export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div
        className="h-8 w-48 rounded-lg"
        style={{ background: 'var(--bg-secondary)' }}
      />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl"
            style={{ background: 'var(--bg-secondary)' }}
          />
        ))}
      </div>
      <div
        className="h-64 rounded-2xl"
        style={{ background: 'var(--bg-secondary)' }}
      />
      <div
        className="h-80 rounded-2xl"
        style={{ background: 'var(--bg-secondary)' }}
      />
    </div>
  );
}
