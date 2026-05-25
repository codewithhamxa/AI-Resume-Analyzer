export default function Skeleton() {
  return (
    <div className="dashboard-card p-6">
      <div className="animate-pulse space-y-4">
        <div className="h-4 w-1/3 rounded bg-slate-200" />
        <div className="h-24 rounded bg-slate-100" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-16 rounded bg-slate-100" />
          <div className="h-16 rounded bg-slate-100" />
          <div className="h-16 rounded bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
