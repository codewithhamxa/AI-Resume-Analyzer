import { FileSearch } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="dashboard-card flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-lg bg-blue-50 text-blue-700">
        <FileSearch size={28} />
      </div>
      <h2 className="mt-5 text-xl font-semibold text-slate-950">Upload or load a resume to begin</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
        The dashboard will extract structured profile details, calculate quality scores, compare job keywords, and prepare personalized improvement advice.
      </p>
    </div>
  );
}
