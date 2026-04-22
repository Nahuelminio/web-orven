"use client"

import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/context/cart"

// Cuando tengas el logo, ponelo en /public/logo.svg (o .png)
// y cambiá LOGO_MODE a "image"
const LOGO_MODE: "text" | "image" = "text"
const LOGO_TEXT = "Tienda Relojes"       // ← cambiá por el nombre real de tu marca
const LOGO_SRC = "/logo.svg"             // ← ruta del logo una vez que lo subas

export default function Header() {
  const { itemCount, openCart } = useCart()

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">

        {/* Nav izquierda */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="/productos"
            prefetch={true}
            className="text-xs tracking-widest uppercase text-zinc-500 hover:text-zinc-900 transition-colors duration-200"
          >
            Colección
          </Link>
          <Link
            href="/productos"
            prefetch={true}
            className="text-xs tracking-widest uppercase text-zinc-500 hover:text-zinc-900 transition-colors duration-200"
          >
            Novedades
          </Link>
        </nav>

        {/* Logo centrado */}
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2"
        >
          {LOGO_MODE === "image" ? (
            <Image src={LOGO_SRC} alt={LOGO_TEXT} width={120} height={32} className="h-8 w-auto" />
          ) : (
            <span className="text-sm font-semibold tracking-[0.3em] uppercase text-zinc-900">
              {LOGO_TEXT}
            </span>
          )}
        </Link>

        {/* Carrito derecha */}
        <div className="ml-auto">
          <button
            onClick={openCart}
            className="relative flex items-center gap-1 text-zinc-500 hover:text-zinc-900 transition-colors duration-200"
            aria-label="Ver carrito"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            {itemCount > 0 && (
              <span className="text-xs font-medium text-zinc-900">
                ({itemCount})
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  )
}
