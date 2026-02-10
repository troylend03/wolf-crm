export default function ShowsLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-8 w-24 bg-[var(--bg-secondary)] rounded-lg" />
        <div className="flex gap-2">
          <div className="h-9 w-44 bg-[var(--bg-secondary)] rounded-lg" />
          <div className="h-9 w-28 bg-[var(--bg-secondary)] rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-40 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg" />
        ))}
      </div>
    </div>
  );
}
