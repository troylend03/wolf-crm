export default function InvitesLoading() {
  return (
    <div className="flex gap-6 animate-pulse">
      {/* Left panel skeleton */}
      <div className="w-full lg:w-2/5 space-y-3">
        <div className="h-8 w-40 bg-[var(--bg-secondary)] rounded-lg" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-24 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg" />
        ))}
      </div>
      {/* Right panel skeleton */}
      <div className="hidden lg:block flex-1 space-y-3">
        <div className="h-8 w-56 bg-[var(--bg-secondary)] rounded-lg" />
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-20 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg" />
        ))}
      </div>
    </div>
  );
}
