import Medusa from "@medusajs/js-sdk"

// Cliente singleton para toda la app
export const medusa = new Medusa({
  baseUrl: process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL!,
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY!,
})

// Singleton del formateador — se crea una sola vez, no en cada llamada
const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
})

// Formatea precio en ARS
export function formatPrice(amount: number | null | undefined): string {
  if (amount == null) return "Consultar"
  return priceFormatter.format(amount / 100) // Medusa guarda en centavos
}
