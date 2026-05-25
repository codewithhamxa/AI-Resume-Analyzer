import { Award, BrainCircuit, FileText, Gauge, MessageSquareText, Target } from 'lucide-react';
import ChatBot from '../components/ChatBot/ChatBot';
import EmptyState from '../components/Dashboard/EmptyState';
import Skeleton from '../components/Dashboard/Skeleton';
import StatCard from '../components/Dashboard/StatCard';
import KeywordMatcher from '../components/KeywordMatcher/KeywordMatcher';
import ResumeAnalysis from '../components/ResumeAnalysis/ResumeAnalysis';
import ExtractedData from '../components/ResumeUpload/ExtractedData';
import ResumeUpload from '../components/ResumeUpload/ResumeUpload';
import { useResumeAnalyzer } from '../hooks/useResumeAnalyzer';
import { Heart } from 'lucide-react';
export default function Home() {
  const {
    resumeData,
    analysis,
    keywordMatch,
    jobDescription,
    setJobDescription,
    fileName,
    isParsing,
    error,
    handleFile,
    loadSampleResume,
    resetResume,
  } = useResumeAnalyzer();

  const hasResume = Boolean(resumeData.rawText);

  return (
    <main className="min-h-screen">
      <Hero />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pb-12 sm:px-6 lg:px-8">
        <ResumeUpload
          onFileAccepted={handleFile}
          onLoadSample={loadSampleResume}
          onReset={resetResume}
          isParsing={isParsing}
          error={error}
          fileName={fileName}
        />

        {isParsing && <Skeleton />}

        {!hasResume && !isParsing ? (
          <EmptyState />
        ) : (
          hasResume && (
            <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Gauge} label="Resume Score" value={`${analysis.score}/100`} tone="blue" />
                <StatCard icon={Target} label="Job Match" value={`${keywordMatch.matchPercentage}%`} tone="indigo" />
                <StatCard icon={FileText} label="Detected Skills" value={resumeData.skills.length} tone="emerald" />
                <StatCard icon={Award} label="Certifications" value={resumeData.certifications.length} tone="amber" />
              </section>

              <ExtractedData resumeData={resumeData} />
              <ResumeAnalysis analysis={analysis} />
              <KeywordMatcher
                jobDescription={jobDescription}
                onJobDescriptionChange={setJobDescription}
                keywordMatch={keywordMatch}
              />
              <ChatBot resumeData={resumeData} analysis={analysis} keywordMatch={keywordMatch} />
            </>
          )
        )}
      </div>
       <Footer />
    </main>
    
  );
}

function Hero() {
  return (
    <header className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
            <BrainCircuit size={14} />
            AI-Powered Resume Analyzer
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">
            Turn a resume into recruiter-ready insights.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Upload a PDF or DOCX resume, extract structured profile data, score its quality, compare it to a target job, and get real-time improvement guidance.
          </p>
        </div>
        <div className="dashboard-card p-5">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <HeroMetric icon={FileText} label="Parsing" value="PDF + DOCX" />
            <HeroMetric icon={Target} label="Matching" value="Job keywords" />
            <HeroMetric icon={MessageSquareText} label="Coach" value="Local AI chat" />
          </div>
        </div>
      </div>
    </header>
  );
}
// footer

function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center sm:flex-row sm:px-6 lg:px-8">
        
        <p className="text-sm text-slate-600">
          © {new Date().getFullYear()} Hamza Javed. All rights reserved.
        </p>

        <p className="flex items-center gap-1 text-sm text-slate-600">
          Made with <Heart size={14} className="text-red-500" /> by{" "}
          <span className="font-semibold text-slate-900">Hamza Javed</span>
        </p>

        <p className="text-sm text-slate-600">
          This project is part of{" "}
          <a
            href="https://www.internee.pk/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
          >
            Internee.pk
          </a>{" "}
          internship program.
        </p>

      </div>
    </footer>
  );
}
function HeroMetric({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-4">
      <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-blue-700 shadow-sm">
        <Icon size={19} />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="font-semibold text-slate-950">{value}</p>
      </div>
    </div>
  );
}
