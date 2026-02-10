export default function GuestsLoading() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-8 bg-zinc-800 rounded w-32" />
        <div className="h-9 bg-zinc-800 rounded w-28" />
      </div>
      <div className="h-10 bg-zinc-800 rounded w-full max-w-sm" />
      <div className="bg-[#111111] border border-[#262626] rounded-lg">
        <div className="h-12 border-b border-[#262626] px-4" />
        {[...Array(10)].map((_, i) => (
          <div key={i} className="h-16 border-b border-[#262626] px-4 flex items-center gap-4">
            <div className="h-10 w-10 bg-zinc-800 rounded-full" />
            <div className="h-4 bg-zinc-800 rounded w-32" />
            <div className="h-4 bg-zinc-800 rounded w-20" />
            <div className="h-4 bg-zinc-800 rounded w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
