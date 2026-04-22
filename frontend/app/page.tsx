import Link from "next/link"
import Image from "next/image"
import { unstable_cache } from "next/cache"
import { medusa } from "@/lib/medusa"
import ProductCard from "@/components/ProductCard"

export const revalidate = 3600

const getFeaturedProducts = unstable_cache(
  async () => {
    try {
      const { products } = await medusa.store.product.list({
        limit: 4,
        region_id: process.env.NEXT_PUBLIC_DEFAULT_REGION_ID,
        fields: "id,title,handle,thumbnail,variants.id,variants.calculated_price",
      })
      return products
    } catch {
      return []
    }
  },
  ["featured-products"],
  { revalidate: 3600, tags: ["products"] }
)

export default async function HomePage() {
  const products = await getFeaturedProducts()

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center text-center px-6 overflow-hidden bg-white">

        {/* Líneas decorativas de fondo */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-[10%] top-0 bottom-0 w-px bg-zinc-100" />
          <div className="absolute left-[50%] top-0 bottom-0 w-px bg-zinc-100" />
          <div className="absolute right-[10%] top-0 bottom-0 w-px bg-zinc-100" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <p className="section-label mb-8">Colección 2026</p>

          <h1 className="text-[clamp(3rem,10vw,8rem)] font-bold leading-[0.9] tracking-tight text-zinc-900 mb-8">
            El tiempo,<br />
            <span className="text-zinc-300">en tus manos.</span>
          </h1>

          <p className="text-zinc-500 text-lg max-w-md mx-auto mb-12 leading-relaxed">
            Relojes y accesorios de calidad.<br />Diseño, precisión y estilo.
          </p>

          <Link href="/productos" className="btn-primary inline-block">
            Ver colección
          </Link>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-300">
          <div className="w-px h-12 bg-zinc-200" />
        </div>
      </section>

      {/* Productos destacados */}
      {products.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="section-label mb-3">Selección</p>
              <h2 className="text-3xl font-semibold text-zinc-900 tracking-tight">
                Destacados
              </h2>
            </div>
            <Link
              href="/productos"
              className="text-xs tracking-widest uppercase text-zinc-400 hover:text-zinc-900 transition-colors"
            >
              Ver todos →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-100">
            {products.map((product) => (
              <div key={product.id} className="bg-white">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Propuesta de valor */}
      <section className="border-t border-zinc-100 py-16">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-100">
          {[
            { label: "Envío gratis", desc: "En compras mayores a $50.000" },
            { label: "Pago seguro", desc: "Mercado Pago — todas las tarjetas" },
            { label: "30 días", desc: "Para cambios y devoluciones" },
          ].map((item) => (
            <div key={item.label} className="py-8 md:py-0 md:px-10 first:pl-0 last:pr-0">
              <p className="text-sm font-semibold text-zinc-900 mb-1">{item.label}</p>
              <p className="text-sm text-zinc-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
