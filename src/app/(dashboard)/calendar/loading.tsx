export default function CalendarLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 bg-[var(--bg-secondary)] rounded-lg" />
        <div className="flex gap-2">
          <div className="h-9 w-24 bg-[var(--bg-secondary)] rounded-lg" />
          <div className="h-9 w-32 bg-[var(--bg-secondary)] rounded-lg" />
        </div>
      </div>
      {/* Calendar grid skeleton */}
      <div className="grid grid-cols-7 gap-2">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-8 bg-[var(--bg-secondary)] rounded-lg" />
            <div className="h-24 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg" />
            <div className="h-24 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
