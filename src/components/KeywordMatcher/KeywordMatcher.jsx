import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Check, ClipboardList, X } from 'lucide-react';

const COLORS = ['#2563eb', '#f59e0b'];

export default function KeywordMatcher({ jobDescription, onJobDescriptionChange, keywordMatch }) {
  return (
    <section className="dashboard-card p-5 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="muted-label">Job Description Matching</p>
          <h2 className="section-title mt-1">Keyword alignment</h2>
        </div>
        <ClipboardList className="text-blue-700" size={24} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <div>
          <label htmlFor="job-description" className="text-sm font-semibold text-slate-700">
            Paste job description
          </label>
          <textarea
            id="job-description"
            value={jobDescription}
            onChange={(event) => onJobDescriptionChange(event.target.value)}
            className="mt-2 min-h-[260px] w-full resize-y rounded-lg border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            placeholder="Paste a target job description to compare required keywords against your resume."
          />
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50 p-5">
          <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
            <div className="relative h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={keywordMatch.chartData}
                    innerRadius={52}
                    outerRadius={72}
                    dataKey="value"
                    stroke="none"
                  >
                    {keywordMatch.chartData.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <p className="text-3xl font-bold text-slate-950">{keywordMatch.matchPercentage}%</p>
                  <p className="text-xs font-semibold text-slate-500">Match</p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">Recommendation</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{keywordMatch.recommendation}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Metric label="Matched" value={keywordMatch.matchedKeywords.length} />
                <Metric label="Missing" value={keywordMatch.missingKeywords.length} />
              </div>
            </div>
          </div>

          <KeywordBadges title="Matched Keywords" icon={Check} tone="emerald" items={keywordMatch.matchedKeywords} />
          <KeywordBadges title="Missing Keywords" icon={X} tone="amber" items={keywordMatch.missingKeywords} />
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-slate-950">{value}</p>
    </div>
  );
}

function KeywordBadges({ title, icon: Icon, tone, items }) {
  const color = tone === 'emerald'
    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
    : 'border-amber-200 bg-amber-50 text-amber-800';

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Icon size={16} />
        {title}
      </div>
      <div className="flex flex-wrap gap-2">
        {items.length ? (
          items.map((item) => (
            <span key={item} className={`badge ${color}`}>
              {item}
            </span>
          ))
        ) : (
          <span className="text-sm text-slate-500">No keywords to show yet.</span>
        )}
      </div>
    </div>
  );
}
