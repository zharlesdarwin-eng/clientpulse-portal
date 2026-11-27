export default function AdminLoading() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-pulse">
      <div className="pb-6 border-b border-slate-800 space-y-2">
        <div className="h-7 w-72 bg-slate-800 rounded-lg" />
        <div className="h-4 w-96 bg-slate-800/60 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3"
          >
            <div className="h-3.5 w-28 bg-slate-800 rounded" />
            <div className="h-7 w-24 bg-slate-800 rounded" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <div className="h-5 w-48 bg-slate-800 rounded" />
        </div>
        <div className="p-6 space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 bg-slate-950/60 rounded-xl border border-slate-800" />
          ))}
        </div>
      </div>
    </div>
  );
}
