export default function Loading() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Stat cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-[#111111] border border-[#262626] rounded-lg p-6 h-28">
            <div className="h-4 bg-zinc-800 rounded w-24 mb-3" />
            <div className="h-8 bg-zinc-800 rounded w-16" />
          </div>
        ))}
      </div>
      {/* Content skeleton */}
      <div className="bg-[#111111] border border-[#262626] rounded-lg p-6 h-64">
        <div className="h-5 bg-zinc-800 rounded w-40 mb-4" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-4 bg-zinc-800 rounded w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
