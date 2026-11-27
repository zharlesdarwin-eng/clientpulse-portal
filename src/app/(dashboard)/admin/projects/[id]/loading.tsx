export default function AdminProjectDetailLoading() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
      <div className="h-4 w-48 bg-slate-800 rounded" />
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="h-6 w-2/3 bg-slate-800 rounded-lg" />
        <div className="h-4 w-full max-w-2xl bg-slate-800/60 rounded" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="h-64 rounded-2xl bg-slate-900/80 border border-slate-800" />
          <div className="h-56 rounded-2xl bg-slate-900/80 border border-slate-800" />
        </div>
        <div className="h-72 rounded-2xl bg-slate-900/80 border border-slate-800" />
      </div>
    </div>
  );
}
