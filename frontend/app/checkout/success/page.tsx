import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "¡Pedido confirmado!" }

export default function SuccessPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md">
        <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mx-auto mb-8">
          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <p className="section-label mb-4">Pedido confirmado</p>
        <h1 className="text-3xl font-semibold text-zinc-900 tracking-tight mb-4">
          ¡Gracias por tu compra!
        </h1>
        <p className="text-zinc-500 text-sm leading-relaxed mb-10">
          Recibiste un email con los detalles de tu pedido.<br />
          Nos pondremos en contacto para coordinar el envío.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/productos" className="btn-primary">
            Seguir comprando
          </Link>
          <Link href="/" className="btn-secondary">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  )
}
