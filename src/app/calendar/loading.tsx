export default function CalendarLoading() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-8 bg-zinc-800 rounded w-48" />
        <div className="flex gap-2">
          <div className="h-9 bg-zinc-800 rounded w-20" />
          <div className="h-9 bg-zinc-800 rounded w-20" />
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-6 bg-zinc-800 rounded" />
            <div className="h-32 bg-[#111111] border border-[#262626] rounded-lg" />
            <div className="h-24 bg-[#111111] border border-[#262626] rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
