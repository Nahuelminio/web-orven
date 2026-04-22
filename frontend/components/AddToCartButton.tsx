"use client"

import { useState } from "react"
import { useCart } from "@/context/cart"

type Props = {
  variantId: string
  title?: string
  thumbnail?: string | null
  unitPrice?: number
}

export default function AddToCartButton({ variantId, title = "", thumbnail, unitPrice }: Props) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  async function handleClick() {
    if (!variantId) return
    await addItem(variantId, 1, { title, thumbnail, unit_price: unitPrice })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <button
      onClick={handleClick}
      disabled={!variantId || added}
      className="btn-primary w-full text-center"
    >
      {added ? "Agregado ✓" : "Agregar al carrito"}
    </button>
  )
}
