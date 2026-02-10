export default function GuestsLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-8 w-32 bg-[#111111] rounded-lg" />
        <div className="flex gap-2">
          <div className="h-9 w-64 bg-[#111111] rounded-lg" />
          <div className="h-9 w-28 bg-[#111111] rounded-lg" />
        </div>
      </div>
      {/* Filters skeleton */}
      <div className="h-10 bg-[#111111] border border-[#262626] rounded-lg" />
      {/* Table skeleton */}
      <div className="bg-[#111111] border border-[#262626] rounded-lg">
        <div className="h-12 border-b border-[#262626]" />
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-16 border-b border-[#1a1a1a]" />
        ))}
      </div>
    </div>
  );
}
