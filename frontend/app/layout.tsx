import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"
import { Suspense } from "react"
import { CartProvider } from "@/context/cart"
import Header from "@/components/Header"
import CartDrawer from "@/components/CartDrawer"
import ProgressBar from "@/components/ProgressBar"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap", // muestra fuente de sistema mientras carga Geist
})

export const metadata: Metadata = {
  title: {
    template: "%s | Tienda Relojes",
    default: "Tienda Relojes — Calidad y Estilo",
  },
  description:
    "Relojes y accesorios de calidad. Envíos a todo el país.",
  openGraph: {
    siteName: "Tienda Relojes",
    locale: "es_AR",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <head>
        {/* Pre-conecta al backend para reducir latencia en el primer request */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL} />
      </head>
      <body className={`${geist.variable} font-sans`}>
        <CartProvider>
          <Suspense fallback={null}>
            <ProgressBar />
          </Suspense>
          <Header />
          <main>{children}</main>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  )
}
