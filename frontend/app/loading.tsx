export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16 animate-pulse">
      {/* Skeleton hero */}
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="h-3 w-24 bg-zinc-100 rounded" />
        <div className="h-16 w-2/3 bg-zinc-100 rounded" />
        <div className="h-16 w-1/2 bg-zinc-100 rounded" />
        <div className="h-4 w-64 bg-zinc-100 rounded mt-2" />
        <div className="h-12 w-36 bg-zinc-100 rounded mt-4" />
      </div>
    </div>
  )
}
