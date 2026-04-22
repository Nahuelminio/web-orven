"use client"

import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/context/cart"
import { formatPrice } from "@/lib/medusa"

export default function CartDrawer() {
  const { cart, isOpen, isLoading, closeCart, removeItem, updateItem } = useCart()

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-50 backdrop-blur-sm transition-opacity"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100">
          <div>
            <p className="text-xs tracking-widest uppercase text-zinc-400 mb-0.5">Tu selección</p>
            <h2 className="text-sm font-semibold text-zinc-900">
              Carrito {cart?.items.length ? `(${cart.items.length})` : ""}
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="text-zinc-300 hover:text-zinc-900 transition-colors"
            aria-label="Cerrar carrito"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {!cart || cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4">
              <div className="text-zinc-200 text-5xl font-light">◯</div>
              <p className="text-sm font-medium text-zinc-400">Tu carrito está vacío</p>
              <button
                onClick={closeCart}
                className="text-xs tracking-widest uppercase text-zinc-400 hover:text-zinc-900 transition-colors underline underline-offset-4"
              >
                Ver colección
              </button>
            </div>
          ) : (
            <ul className="space-y-6">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  {/* Imagen */}
                  <div className="w-16 h-16 relative bg-zinc-50 flex-shrink-0 overflow-hidden">
                    {item.thumbnail ? (
                      <Image src={item.thumbnail} alt={item.title} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-200 text-xl">◯</div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-900 truncate mb-1">
                      {item.title}
                    </p>
                    <p className="text-sm text-zinc-400 mb-3">
                      {formatPrice(item.unit_price * item.quantity)}
                    </p>

                    {/* Cantidad */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => item.quantity > 1 ? updateItem(item.id, item.quantity - 1) : removeItem(item.id)}
                        disabled={isLoading}
                        className="w-6 h-6 flex items-center justify-center border border-zinc-200 text-zinc-500 hover:border-zinc-900 hover:text-zinc-900 transition-colors disabled:opacity-30 text-xs"
                      >
                        −
                      </button>
                      <span className="text-xs text-zinc-600 w-3 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateItem(item.id, item.quantity + 1)}
                        disabled={isLoading}
                        className="w-6 h-6 flex items-center justify-center border border-zinc-200 text-zinc-500 hover:border-zinc-900 hover:text-zinc-900 transition-colors disabled:opacity-30 text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Eliminar */}
                  <button
                    onClick={() => removeItem(item.id)}
                    disabled={isLoading}
                    className="text-zinc-200 hover:text-zinc-500 transition-colors disabled:opacity-30 self-start mt-1"
                    aria-label="Eliminar"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart && cart.items.length > 0 && (
          <div className="border-t border-zinc-100 px-6 py-6 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs tracking-widest uppercase text-zinc-400">Total</span>
              <span className="text-base font-semibold text-zinc-900">{formatPrice(cart.total)}</span>
            </div>
            <Link href="/checkout" onClick={closeCart} className="btn-primary block w-full text-center">
              Finalizar compra
            </Link>
            <button onClick={closeCart} className="btn-secondary block w-full text-center text-xs">
              Seguir comprando
            </button>
          </div>
        )}
      </div>
    </>
  )
}
