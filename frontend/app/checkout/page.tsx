"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/context/cart"
import { medusa, formatPrice } from "@/lib/medusa"

const PROVINCIAS = [
  "Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut",
  "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy",
  "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén",
  "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz",
  "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán",
]

type ShippingOption = {
  id: string
  name: string
  amount: number
  description: string
}

type FormData = {
  email: string
  firstName: string
  lastName: string
  address: string
  city: string
  province: string
  postalCode: string
  phone: string
}

export default function CheckoutPage() {
  const { cart, closeCart } = useCart()
  const router = useRouter()

  const [form, setForm] = useState<FormData>({
    email: "", firstName: "", lastName: "",
    address: "", city: "", province: "", postalCode: "", phone: "",
  })
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
  const [selectedShipping, setSelectedShipping] = useState("")
  const [step, setStep] = useState<"form" | "shipping" | "paying">("form")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { closeCart() }, [closeCart])

  useEffect(() => {
    if (cart !== null && cart.items.length === 0) router.push("/productos")
  }, [cart, router])

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!cart) return
    setLoading(true)
    setError(null)
    try {
      await medusa.store.cart.update(cart.id, {
        email: form.email,
        shipping_address: {
          first_name: form.firstName,
          last_name: form.lastName,
          address_1: form.address,
          city: form.city,
          province: form.province,
          postal_code: form.postalCode,
          phone: form.phone,
          country_code: "ar",
        },
      })

      // Cargar opciones de envío
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL}/store/shipping-options?cart_id=${cart.id}`,
        { headers: { "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY! } }
      )
      const data = await res.json()
      const options: ShippingOption[] = (data.shipping_options ?? []).map((o: any) => ({
        id: o.id,
        name: o.name,
        amount: o.amount ?? o.prices?.[0]?.amount ?? 0,
        description: o.type?.description ?? "",
      }))
      setShippingOptions(options)
      if (options.length > 0) setSelectedShipping(options[0].id)
      setStep("shipping")
    } catch {
      setError("Error al guardar los datos. Intentá de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  async function handlePagar() {
    if (!cart || !selectedShipping) return
    setLoading(true)
    setError(null)
    setStep("paying")
    try {
      await medusa.store.cart.addShippingMethod(cart.id, { option_id: selectedShipping })

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL}/store/carts/${cart.id}/payment-sessions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY!,
          },
          body: JSON.stringify({ provider_id: "pp_mercadopago_mercadopago" }),
        }
      )
      const data = await res.json()
      const initPoint =
        data.cart?.payment_session?.data?.sandbox_init_point ??
        data.cart?.payment_session?.data?.init_point

      if (!initPoint) throw new Error("No se pudo iniciar el pago. Verificá la configuración de Mercado Pago.")
      window.location.href = initPoint
    } catch (err: any) {
      setError(err.message ?? "Error al procesar el pago. Intentá de nuevo.")
      setStep("shipping")
    } finally {
      setLoading(false)
    }
  }

  const shippingCost = shippingOptions.find((o) => o.id === selectedShipping)?.amount ?? 0
  const total = (cart?.total ?? 0) + shippingCost

  if (!cart || cart.items.length === 0) return null

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-zinc-100">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold tracking-[0.2em] uppercase text-zinc-900">
            Tienda Relojes
          </Link>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className={step === "form" ? "text-zinc-900 font-medium" : ""}>Datos</span>
            <span>→</span>
            <span className={step === "shipping" ? "text-zinc-900 font-medium" : ""}>Envío</span>
            <span>→</span>
            <span className={step === "paying" ? "text-zinc-900 font-medium" : ""}>Pago</span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-16">

        {/* ── Formulario / Envío ── */}
        <div>

          {/* PASO 1: Datos */}
          {step === "form" && (
            <form onSubmit={handleFormSubmit} className="space-y-10">
              <section>
                <h2 className="section-label mb-6">Contacto</h2>
                <InputField
                  label="Email" type="email" required
                  value={form.email}
                  onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                />
              </section>

              <section>
                <h2 className="section-label mb-6">Dirección de envío</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <InputField label="Nombre" required value={form.firstName}
                      onChange={(v) => setForm((f) => ({ ...f, firstName: v }))} />
                    <InputField label="Apellido" required value={form.lastName}
                      onChange={(v) => setForm((f) => ({ ...f, lastName: v }))} />
                  </div>
                  <InputField label="Dirección (calle y número)" required value={form.address}
                    onChange={(v) => setForm((f) => ({ ...f, address: v }))} />
                  <div className="grid grid-cols-2 gap-4">
                    <InputField label="Ciudad" required value={form.city}
                      onChange={(v) => setForm((f) => ({ ...f, city: v }))} />
                    <InputField label="Código postal" required value={form.postalCode}
                      onChange={(v) => setForm((f) => ({ ...f, postalCode: v }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 mb-1.5 tracking-wide">
                      Provincia <span className="text-zinc-300">*</span>
                    </label>
                    <select
                      required
                      value={form.province}
                      onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))}
                      className="w-full border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors bg-white"
                    >
                      <option value="">Seleccioná una provincia</option>
                      {PROVINCIAS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <InputField label="Teléfono" type="tel" value={form.phone}
                    onChange={(v) => setForm((f) => ({ ...f, phone: v }))} />
                </div>
              </section>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? "Guardando..." : "Continuar →"}
              </button>
            </form>
          )}

          {/* PASO 2: Envío + Pago */}
          {(step === "shipping" || step === "paying") && (
            <div className="space-y-8">
              {/* Resumen contacto */}
              <SummaryRow label="Contacto" value={form.email} onEdit={() => setStep("form")} />
              <SummaryRow
                label="Envío a"
                value={`${form.firstName} ${form.lastName} — ${form.address}, ${form.city}, ${form.province}`}
                onEdit={() => setStep("form")}
              />

              {/* Opciones de envío */}
              <section>
                <h2 className="section-label mb-4">Método de envío</h2>
                {shippingOptions.length === 0 ? (
                  <p className="text-sm text-zinc-400">Cargando opciones...</p>
                ) : (
                  <div className="space-y-3">
                    {shippingOptions.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between border px-4 py-4 cursor-pointer transition-colors ${
                          selectedShipping === opt.id ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 hover:border-zinc-400"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio" name="shipping" value={opt.id}
                            checked={selectedShipping === opt.id}
                            onChange={() => setSelectedShipping(opt.id)}
                            className="accent-zinc-900"
                          />
                          <div>
                            <p className="text-sm font-medium text-zinc-900">{opt.name}</p>
                            {opt.description && <p className="text-xs text-zinc-400 mt-0.5">{opt.description}</p>}
                          </div>
                        </div>
                        <span className="text-sm font-medium text-zinc-900">
                          {opt.amount === 0 ? "Gratis" : formatPrice(opt.amount)}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </section>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <button
                onClick={handlePagar}
                disabled={loading || !selectedShipping || step === "paying"}
                className="btn-primary w-full disabled:opacity-50"
              >
                {step === "paying" ? "Redirigiendo a Mercado Pago..." : "Pagar con Mercado Pago"}
              </button>

              <p className="text-xs text-zinc-400 text-center">
                Serás redirigido a Mercado Pago para completar el pago de forma segura.
              </p>
            </div>
          )}
        </div>

        {/* ── Resumen del pedido ── */}
        <div className="lg:border-l lg:border-zinc-100 lg:pl-12">
          <h2 className="section-label mb-6">Tu pedido</h2>

          <ul className="space-y-4 mb-8">
            {cart.items.map((item) => (
              <li key={item.id} className="flex gap-4">
                <div className="relative w-16 h-16 bg-zinc-50 flex-shrink-0 overflow-hidden">
                  {item.thumbnail
                    ? <Image src={item.thumbnail} alt={item.title} fill className="object-cover" sizes="64px" />
                    : <div className="w-full h-full flex items-center justify-center text-zinc-200 text-xl">◯</div>
                  }
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-600 text-white text-[10px] flex items-center justify-center font-medium">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 flex items-center justify-between gap-2">
                  <p className="text-sm text-zinc-700 leading-snug">{item.title}</p>
                  <p className="text-sm text-zinc-900 whitespace-nowrap">{formatPrice(item.unit_price * item.quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-zinc-100 pt-6 space-y-3">
            <div className="flex justify-between text-sm text-zinc-500">
              <span>Subtotal</span>
              <span>{formatPrice(cart.total)}</span>
            </div>
            <div className="flex justify-between text-sm text-zinc-500">
              <span>Envío</span>
              <span>
                {step === "form" ? "—" : shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-zinc-900 pt-3 border-t border-zinc-100">
              <span>Total</span>
              <span>{step === "form" ? formatPrice(cart.total) : formatPrice(total)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

function InputField({
  label, type = "text", value, onChange, required = false,
}: {
  label: string; type?: string; value: string
  onChange: (v: string) => void; required?: boolean
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-500 mb-1.5 tracking-wide">
        {label} {required && <span className="text-zinc-300">*</span>}
      </label>
      <input
        type={type} required={required} value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-zinc-200 px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
      />
    </div>
  )
}

function SummaryRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="section-label">{label}</span>
        <button onClick={onEdit} className="text-xs text-zinc-400 hover:text-zinc-900 underline underline-offset-2">
          Editar
        </button>
      </div>
      <div className="border border-zinc-100 px-4 py-3 text-sm text-zinc-600">{value}</div>
    </div>
  )
}
