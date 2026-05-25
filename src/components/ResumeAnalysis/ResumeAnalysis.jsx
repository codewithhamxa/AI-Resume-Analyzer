import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Target, TrendingUp, XCircle } from 'lucide-react';

export default function ResumeAnalysis({ analysis }) {
  const trendData = analysis.breakdown.map((item) => ({
    name: item.label.split(' ')[0],
    score: item.score,
  }));

  return (
    <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
      <div className="dashboard-card p-6">
        <p className="muted-label">Resume Score</p>
        <div className="mt-4 flex items-end gap-3">
          <span className="text-5xl font-bold text-slate-950">{analysis.score}</span>
          <span className="pb-2 text-lg font-semibold text-slate-500">/100</span>
        </div>
        <div className="mt-5 h-3 rounded-full bg-slate-100">
          <div
            className="h-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 transition-all"
            style={{ width: `${analysis.score}%` }}
          />
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          Score combines contact completeness, content depth, ATS structure, keyword relevance, and readability.
        </p>
        <div className="mt-6 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="score" stroke="#2563eb" fill="url(#scoreFill)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-card p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="muted-label">Score Breakdown</p>
            <h2 className="section-title mt-1">Quality factors</h2>
          </div>
          <Target className="text-blue-700" size={24} />
        </div>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analysis.breakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" hide />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="score" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {analysis.breakdown.map((item) => (
            <div key={item.key} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                <span className="text-sm font-bold text-slate-950">{item.score}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <FeedbackPanel title="Strengths" icon={CheckCircle2} tone="emerald" items={analysis.strengths} />
      <FeedbackPanel title="Weaknesses" icon={XCircle} tone="red" items={analysis.weaknesses} />
      <FeedbackPanel title="Personalized Suggestions" icon={TrendingUp} tone="blue" items={analysis.suggestions} wide />
    </section>
  );
}

function FeedbackPanel({ title, icon: Icon, tone, items, wide = false }) {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
  }[tone];

  return (
    <div className={`dashboard-card p-5 ${wide ? 'xl:col-span-2' : ''}`}>
      <div className="mb-4 flex items-center gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-lg border ${colors}`}>
          <Icon size={19} />
        </div>
        <h3 className="font-semibold text-slate-950">{title}</h3>
      </div>
      <ul className="space-y-3">
        {(items.length ? items : ['No major issues detected. Keep tailoring the resume to each role.']).map((item) => (
          <li key={item} className="rounded-lg bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-700">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
