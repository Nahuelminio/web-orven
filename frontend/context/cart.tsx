"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react"
import { medusa } from "@/lib/medusa"

type CartItem = {
  id: string
  title: string
  quantity: number
  unit_price: number
  thumbnail: string | null
  variant_id: string
}

type Cart = {
  id: string
  items: CartItem[]
  total: number
  subtotal: number
  region_id: string
}

type CartContextType = {
  cart: Cart | null
  isOpen: boolean
  isLoading: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (variantId: string, quantity?: number, meta?: { title: string; thumbnail?: string | null; unit_price?: number }) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  updateItem: (itemId: string, quantity: number) => Promise<void>
  itemCount: number
}

const CartContext = createContext<CartContextType | null>(null)

const CART_ID_KEY = "medusa_cart_id"
const REGION_ID = process.env.NEXT_PUBLIC_DEFAULT_REGION_ID!

function recalcTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  // Ref para evitar doble-creación de carrito en concurrent mode
  const creatingCart = useRef(false)
  const cartRef = useRef<Cart | null>(null)
  cartRef.current = cart

  useEffect(() => {
    const cartId = localStorage.getItem(CART_ID_KEY)
    if (!cartId) return
    medusa.store.cart
      .retrieve(cartId)
      .then(({ cart }) => setCart(cart as unknown as Cart))
      .catch(() => localStorage.removeItem(CART_ID_KEY))
  }, [])

  const getOrCreateCart = useCallback(async (): Promise<Cart> => {
    if (cartRef.current) return cartRef.current
    if (creatingCart.current) {
      // Espera hasta que el otro proceso termine
      await new Promise((r) => setTimeout(r, 500))
      return cartRef.current!
    }
    creatingCart.current = true
    const { cart: newCart } = await medusa.store.cart.create({ region_id: REGION_ID })
    localStorage.setItem(CART_ID_KEY, newCart.id)
    setCart(newCart as unknown as Cart)
    creatingCart.current = false
    return newCart as unknown as Cart
  }, [])

  const addItem = useCallback(
    async (
      variantId: string,
      quantity = 1,
      meta?: { title: string; thumbnail?: string | null; unit_price?: number }
    ) => {
      // 1. Optimistic: mostramos el drawer de inmediato con el item provisional
      const tempId = `temp_${variantId}_${Date.now()}`
      if (meta && cartRef.current) {
        setCart((prev) => {
          if (!prev) return prev
          const existing = prev.items.find((i) => i.variant_id === variantId)
          if (existing) {
            const items = prev.items.map((i) =>
              i.variant_id === variantId ? { ...i, quantity: i.quantity + quantity } : i
            )
            return { ...prev, items, total: recalcTotal(items) }
          }
          const items = [
            ...prev.items,
            {
              id: tempId,
              title: meta.title,
              quantity,
              unit_price: meta.unit_price ?? 0,
              thumbnail: meta.thumbnail ?? null,
              variant_id: variantId,
            },
          ]
          return { ...prev, items, total: recalcTotal(items) }
        })
      }
      setIsOpen(true)
      setIsLoading(true)

      try {
        const currentCart = await getOrCreateCart()
        const { cart: updated } = await medusa.store.cart.createLineItem(
          currentCart.id,
          { variant_id: variantId, quantity }
        )
        // Reemplaza con datos reales del servidor
        setCart(updated as unknown as Cart)
      } catch {
        // Revertir optimistic si falla
        setCart((prev) => {
          if (!prev) return prev
          const items = prev.items.filter((i) => i.id !== tempId)
          return { ...prev, items, total: recalcTotal(items) }
        })
      } finally {
        setIsLoading(false)
      }
    },
    [getOrCreateCart]
  )

  const removeItem = useCallback(
    async (itemId: string) => {
      if (!cart) return
      // Optimistic: sacamos el item de inmediato
      const prev = cart
      setCart((c) => {
        if (!c) return c
        const items = c.items.filter((i) => i.id !== itemId)
        return { ...c, items, total: recalcTotal(items) }
      })

      try {
        const { cart: updated } = await medusa.store.cart.deleteLineItem(cart.id, itemId)
        setCart(updated as unknown as Cart)
      } catch {
        setCart(prev) // revertir si falla
      }
    },
    [cart]
  )

  const updateItem = useCallback(
    async (itemId: string, quantity: number) => {
      if (!cart) return
      const prev = cart
      // Optimistic: actualizamos cantidad de inmediato
      setCart((c) => {
        if (!c) return c
        const items = c.items.map((i) =>
          i.id === itemId ? { ...i, quantity } : i
        )
        return { ...c, items, total: recalcTotal(items) }
      })

      try {
        const { cart: updated } = await medusa.store.cart.updateLineItem(
          cart.id,
          itemId,
          { quantity }
        )
        setCart(updated as unknown as Cart)
      } catch {
        setCart(prev)
      }
    },
    [cart]
  )

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  return (
    <CartContext.Provider
      value={{
        cart,
        isOpen,
        isLoading,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        removeItem,
        updateItem,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>")
  return ctx
}
