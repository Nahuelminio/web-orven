import type { Metadata } from "next"
import { unstable_cache } from "next/cache"
import { medusa } from "@/lib/medusa"
import ProductCard from "@/components/ProductCard"

export const metadata: Metadata = {
  title: "Colección",
  description: "Explorá nuestra colección completa de relojes.",
}

export const revalidate = 3600

const getProducts = unstable_cache(
  async () => {
    const { products } = await medusa.store.product.list({
      limit: 50,
      region_id: process.env.NEXT_PUBLIC_DEFAULT_REGION_ID,
      fields: "id,title,handle,thumbnail,variants.id,variants.calculated_price",
    })
    return products
  },
  ["products-list"],
  { revalidate: 3600, tags: ["products"] }
)

export default async function ProductosPage() {
  const products = await getProducts()

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">

      {/* Header de página */}
      <div className="mb-16 flex items-end justify-between border-b border-zinc-100 pb-8">
        <div>
          <p className="section-label mb-3">Catálogo</p>
          <h1 className="text-4xl font-semibold text-zinc-900 tracking-tight">
            Colección
          </h1>
        </div>
        <p className="text-sm text-zinc-400">
          {products.length} {products.length === 1 ? "producto" : "productos"}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-32 text-zinc-300">
          <p className="text-6xl mb-6 font-light">◯</p>
          <p className="text-lg font-medium text-zinc-400">Sin productos todavía</p>
          <p className="text-sm text-zinc-300 mt-2">
            Cargá productos desde el panel de administración.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-zinc-100">
          {products.map((product) => (
            <div key={product.id} className="bg-white">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
