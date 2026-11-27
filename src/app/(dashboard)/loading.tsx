export default function DashboardLoading() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
      <div className="h-8 w-56 bg-slate-800 rounded-lg" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-slate-900/70 border border-slate-800"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-slate-900/70 border border-slate-800" />
    </div>
  );
}
