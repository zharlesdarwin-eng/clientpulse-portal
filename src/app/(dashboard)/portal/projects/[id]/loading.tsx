export default function ProjectDetailLoading() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
      <div className="h-4 w-40 bg-slate-800 rounded" />

      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div className="h-5 w-28 bg-slate-800 rounded-full" />
            <div className="h-7 w-2/3 bg-slate-800 rounded-lg" />
            <div className="h-4 w-full max-w-xl bg-slate-800/60 rounded" />
          </div>
          <div className="space-y-2 sm:text-right">
            <div className="h-3 w-16 bg-slate-800 rounded sm:ml-auto" />
            <div className="h-7 w-28 bg-slate-800 rounded sm:ml-auto" />
            <div className="h-3.5 w-36 bg-slate-800/60 rounded sm:ml-auto" />
          </div>
        </div>
        <div className="h-2 w-full bg-slate-800 rounded-full" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="h-5 w-44 bg-slate-800 rounded" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 bg-slate-950/60 rounded-xl border border-slate-800" />
            ))}
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="h-5 w-48 bg-slate-800 rounded" />
            <div className="h-24 bg-slate-950/60 rounded-xl border border-slate-800" />
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 h-72">
          <div className="h-5 w-36 bg-slate-800 rounded" />
          <div className="h-24 bg-slate-950/60 rounded-xl border border-slate-800" />
          <div className="h-14 bg-slate-950/60 rounded-xl border border-slate-800" />
        </div>
      </div>
    </div>
  );
}
