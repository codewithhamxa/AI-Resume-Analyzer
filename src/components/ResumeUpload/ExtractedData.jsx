import { Award, BriefcaseBusiness, GraduationCap, Link, Mail, Phone, UserRound, Wrench } from 'lucide-react';

export default function ExtractedData({ resumeData }) {
  return (
    <section className="grid gap-5 lg:grid-cols-2">
      <InfoCard title="Personal Information" icon={UserRound}>
        <InfoRow icon={UserRound} label="Name" value={resumeData.fullName || 'Not detected'} />
        <InfoRow icon={Mail} label="Email" value={resumeData.email || 'Not detected'} />
        <InfoRow icon={Phone} label="Phone" value={resumeData.phone || 'Not detected'} />
        <div className="mt-4">
          <p className="muted-label">Social Links</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {resumeData.socialLinks.length ? (
              resumeData.socialLinks.map((item) => (
                <a
                  key={item}
                  href={item}
                  target="_blank"
                  rel="noreferrer"
                  className="badge border-blue-200 bg-blue-50 text-blue-700"
                >
                  <Link size={13} />
                  {item.includes('github') ? 'GitHub' : 'LinkedIn'}
                </a>
              ))
            ) : (
              <span className="text-sm text-slate-500">No LinkedIn or GitHub link detected.</span>
            )}
          </div>
        </div>
      </InfoCard>

      <InfoCard title="Skills" icon={Wrench}>
        <BadgeList items={resumeData.skills} empty="No skills detected." />
      </InfoCard>

      <InfoCard title="Experience" icon={BriefcaseBusiness}>
        <LineList items={resumeData.experience} empty="No experience section detected." />
      </InfoCard>

      <InfoCard title="Education" icon={GraduationCap}>
        <LineList items={resumeData.education} empty="No education section detected." />
      </InfoCard>

      <InfoCard title="Projects" icon={BriefcaseBusiness}>
        <LineList items={resumeData.projects} empty="No project section detected." />
      </InfoCard>

      <InfoCard title="Certifications" icon={Award}>
        <LineList items={resumeData.certifications} empty="No certifications detected." />
      </InfoCard>
    </section>
  );
}

function InfoCard({ title, icon: Icon, children }) {
  return (
    <div className="dashboard-card p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-50 text-indigo-700">
          <Icon size={19} />
        </div>
        <h3 className="font-semibold text-slate-950">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="mb-3 flex items-center gap-3 text-sm">
      <Icon className="text-slate-400" size={16} />
      <span className="w-16 shrink-0 font-semibold text-slate-500">{label}</span>
      <span className="min-w-0 break-words text-slate-900">{value}</span>
    </div>
  );
}

function BadgeList({ items, empty }) {
  if (!items.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className="badge border-slate-200 bg-slate-50 text-slate-700">
          {item}
        </span>
      ))}
    </div>
  );
}

function LineList({ items, empty }) {
  if (!items.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-700">
          {item}
        </li>
      ))}
    </ul>
  );
}
