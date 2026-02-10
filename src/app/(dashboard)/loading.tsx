export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Stats skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-[#111111] border border-[#262626] rounded-lg p-4 h-20" />
        ))}
      </div>
      {/* Content skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111111] border border-[#262626] rounded-lg h-80" />
        <div className="bg-[#111111] border border-[#262626] rounded-lg h-80" />
      </div>
    </div>
  );
}
