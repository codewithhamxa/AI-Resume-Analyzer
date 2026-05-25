export default function StatCard({ icon: Icon, label, value, tone = 'blue' }) {
  const toneClass = {
    blue: 'bg-blue-50 text-blue-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  }[tone];

  return (
    <div className="dashboard-card p-5">
      <div className="flex items-center gap-4">
        <div className={`grid h-11 w-11 place-items-center rounded-lg ${toneClass}`}>
          <Icon size={21} />
        </div>
        <div>
          <p className="muted-label">{label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-950">{value}</p>
        </div>
      </div>
    </div>
  );
}
