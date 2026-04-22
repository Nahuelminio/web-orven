import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Pago no procesado" }

export default function FailurePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md">
        <div className="w-16 h-16 rounded-full border-2 border-zinc-200 flex items-center justify-center mx-auto mb-8">
          <svg className="w-7 h-7 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <p className="section-label mb-4">Pago no procesado</p>
        <h1 className="text-3xl font-semibold text-zinc-900 tracking-tight mb-4">
          No pudimos procesar tu pago
        </h1>
        <p className="text-zinc-500 text-sm leading-relaxed mb-10">
          Tu pedido no fue cobrado.<br />
          Podés intentarlo de nuevo o usar otro medio de pago.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/checkout" className="btn-primary">
            Reintentar
          </Link>
          <Link href="/productos" className="btn-secondary">
            Volver a la tienda
          </Link>
        </div>
      </div>
    </div>
  )
}
