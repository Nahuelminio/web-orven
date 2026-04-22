export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="animate-pulse">
        {/* Header skeleton */}
        <div className="mb-16 border-b border-zinc-100 pb-8">
          <div className="h-3 w-16 bg-zinc-100 rounded mb-3" />
          <div className="h-9 w-36 bg-zinc-100 rounded" />
        </div>

        {/* Grid skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-zinc-100">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white p-6">
              <div className="aspect-square bg-zinc-100 rounded mb-5" />
              <div className="flex justify-between">
                <div className="h-3 w-28 bg-zinc-100 rounded" />
                <div className="h-3 w-16 bg-zinc-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
