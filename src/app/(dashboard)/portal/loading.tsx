export default function PortalLoading() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="space-y-2">
          <div className="h-7 w-64 bg-slate-800 rounded-lg" />
          <div className="h-4 w-96 bg-slate-800/70 rounded-lg" />
        </div>
        <div className="h-10 w-48 bg-slate-800 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3"
          >
            <div className="h-3.5 w-32 bg-slate-800 rounded" />
            <div className="h-8 w-16 bg-slate-800 rounded" />
            <div className="h-3 w-44 bg-slate-800/60 rounded" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4"
          >
            <div className="h-5 w-24 bg-slate-800 rounded-full" />
            <div className="h-6 w-3/4 bg-slate-800 rounded-lg" />
            <div className="h-4 w-full bg-slate-800/60 rounded" />
            <div className="h-2 w-full bg-slate-800 rounded-full mt-4" />
            <div className="flex justify-between pt-4 border-t border-slate-800/60">
              <div className="h-3.5 w-32 bg-slate-800 rounded" />
              <div className="h-3.5 w-20 bg-slate-800 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
