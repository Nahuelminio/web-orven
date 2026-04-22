import Link from "next/link"
import Image from "next/image"
import { formatPrice } from "@/lib/medusa"

type Product = {
  id: string
  title: string
  handle?: string | null
  thumbnail?: string | null
  variants?: Array<{
    id: string
    calculated_price?: { calculated_amount?: number | null } | null
  }> | null
}

export default function ProductCard({ product }: { product: Product }) {
  const price = product.variants?.[0]?.calculated_price?.calculated_amount

  return (
    <Link
      href={`/productos/${product.handle ?? product.id}`}
      prefetch={true}
      className="group block p-6 hover:bg-zinc-50 transition-colors duration-300"
    >
      {/* Imagen */}
      <div className="aspect-square relative bg-zinc-50 mb-5 overflow-hidden">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 48vw, 100vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-zinc-200">
            ◯
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-zinc-900 leading-snug group-hover:text-zinc-600 transition-colors">
          {product.title}
        </h3>
        <p className="text-sm text-zinc-500 whitespace-nowrap flex-shrink-0">
          {formatPrice(price)}
        </p>
      </div>
    </Link>
  )
}
