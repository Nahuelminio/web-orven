import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Image from "next/image"
import { unstable_cache } from "next/cache"
import { medusa, formatPrice } from "@/lib/medusa"
import AddToCartButton from "@/components/AddToCartButton"

type Props = { params: Promise<{ handle: string }> }

const getProduct = (handle: string) =>
  unstable_cache(
    async () => {
      try {
        const { products } = await medusa.store.product.list({
          handle,
          region_id: process.env.NEXT_PUBLIC_DEFAULT_REGION_ID,
          fields:
            "id,title,description,thumbnail,images,variants.id,variants.title,variants.calculated_price,variants.inventory_quantity",
        })
        return products[0] ?? null
      } catch {
        return null
      }
    },
    [`product-${handle}`],
    { revalidate: 3600, tags: ["products", `product-${handle}`] }
  )()

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params
  const product = await getProduct(handle)
  return {
    title: product?.title ?? "Producto",
    description: product?.description ?? undefined,
    openGraph: { images: product?.thumbnail ? [product.thumbnail] : [] },
  }
}

export const revalidate = 3600

// Pre-genera todas las páginas de producto en build time
export async function generateStaticParams() {
  try {
    const { products } = await medusa.store.product.list({
      limit: 100,
      fields: "handle",
    })
    return products
      .filter((p) => p.handle)
      .map((p) => ({ handle: p.handle! }))
  } catch {
    return []
  }
}

export default async function ProductoPage({ params }: Props) {
  const { handle } = await params

  const product = await getProduct(handle)

  if (!product) notFound()

  const mainImage = product.thumbnail ?? product.images?.[0]?.url
  const firstVariant = product.variants?.[0]

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24">

        {/* Imagen */}
        <div className="aspect-square relative bg-zinc-50 overflow-hidden">
          {mainImage ? (
            <Image
              src={mainImage}
              alt={product.title}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-200 text-6xl">
              ◯
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <p className="section-label mb-4">Producto</p>

          <h1 className="text-3xl font-semibold text-zinc-900 tracking-tight mb-4">
            {product.title}
          </h1>

          <p className="text-2xl text-zinc-900 font-light mb-8">
            {formatPrice(firstVariant?.calculated_price?.calculated_amount)}
          </p>

          {product.description && (
            <p className="text-zinc-500 leading-relaxed mb-10 text-sm">
              {product.description}
            </p>
          )}

          {/* Variantes */}
          {(product.variants?.length ?? 0) > 1 && (
            <div className="mb-8">
              <p className="text-xs font-medium tracking-widest uppercase text-zinc-400 mb-3">
                Variante
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants!.map((v) => (
                  <span
                    key={v.id}
                    className="border border-zinc-200 px-4 py-2 text-xs text-zinc-600 hover:border-zinc-900 cursor-pointer transition-colors"
                  >
                    {v.title}
                  </span>
                ))}
              </div>
            </div>
          )}

          <AddToCartButton
            variantId={firstVariant?.id ?? ""}
            title={product.title}
            thumbnail={mainImage ?? null}
            unitPrice={firstVariant?.calculated_price?.calculated_amount ?? 0}
          />

          <div className="mt-8 pt-8 border-t border-zinc-100 flex flex-col gap-2">
            <p className="text-xs text-zinc-400">✓ Envío a todo el país</p>
            <p className="text-xs text-zinc-400">✓ Pago con Mercado Pago en cuotas</p>
            <p className="text-xs text-zinc-400">✓ 30 días para cambios y devoluciones</p>
          </div>
        </div>
      </div>
    </div>
  )
}
