export default function IntakeLoading() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
      <div className="h-4 w-40 bg-slate-800 rounded" />
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 pb-6 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-slate-800" />
          <div className="space-y-2">
            <div className="h-5 w-48 bg-slate-800 rounded" />
            <div className="h-3.5 w-72 bg-slate-800/60 rounded" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-10 bg-slate-950 rounded-xl border border-slate-800" />
          <div className="h-32 bg-slate-950 rounded-xl border border-slate-800" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-10 bg-slate-950 rounded-xl border border-slate-800" />
            <div className="h-10 bg-slate-950 rounded-xl border border-slate-800" />
          </div>
        </div>
      </div>
    </div>
  );
}
