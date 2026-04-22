export default function LoadingProducto() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-16 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24">

        {/* Imagen skeleton */}
        <div className="aspect-square bg-zinc-100" />

        {/* Info skeleton */}
        <div className="flex flex-col justify-center gap-4">
          <div className="h-3 w-16 bg-zinc-100 rounded" />
          <div className="h-8 w-2/3 bg-zinc-100 rounded" />
          <div className="h-7 w-1/3 bg-zinc-100 rounded" />
          <div className="space-y-2 mt-2">
            <div className="h-3 w-full bg-zinc-100 rounded" />
            <div className="h-3 w-5/6 bg-zinc-100 rounded" />
            <div className="h-3 w-4/6 bg-zinc-100 rounded" />
          </div>
          <div className="h-12 w-full bg-zinc-100 rounded mt-4" />
        </div>

      </div>
    </div>
  )
}
