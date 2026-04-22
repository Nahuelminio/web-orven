import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Pago en proceso" }

export default function PendingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md">
        <div className="w-16 h-16 rounded-full border-2 border-zinc-300 flex items-center justify-center mx-auto mb-8">
          <svg className="w-7 h-7 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
          </svg>
        </div>

        <p className="section-label mb-4">Pago en proceso</p>
        <h1 className="text-3xl font-semibold text-zinc-900 tracking-tight mb-4">
          Estamos procesando tu pago
        </h1>
        <p className="text-zinc-500 text-sm leading-relaxed mb-10">
          Tu pago está siendo procesado por Mercado Pago.<br />
          Recibirás un email de confirmación en breve.
        </p>

        <Link href="/" className="btn-secondary inline-block">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
