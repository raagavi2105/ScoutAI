import Link from "next/link";
import type { CSSProperties } from "react";

const PIPELINE_STEPS = [
  "Job Description",
  "AI Parsing",
  "Candidate Discovery",
  "Interest and Risk Evaluation",
  "Ranked Shortlist",
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-16 pt-24 sm:px-8 sm:pt-28">
      <section className="glass-panel shimmer-border section-reveal relative overflow-hidden rounded-3xl px-8 py-16 md:px-12 md:py-20">
        <div className="floating-orb floating-orb--one" />
        <div className="floating-orb floating-orb--two" />
        <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.16em] text-cyan-200">
          AI Recruiting Command Center
        </p>
        <h1 className="hero-title mt-5 max-w-4xl text-4xl font-semibold text-white sm:text-5xl md:text-6xl">
          Build ranked, explainable talent shortlists with AI.
        </h1>
        <p className="mt-6 max-w-3xl text-base text-slate-300 sm:text-lg">
          Parse job descriptions, discover candidates, evaluate interest, and generate recruiter-ready shortlists in seconds.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/scout" className="neon-outline rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5">
            Start Scouting
          </Link>
          <Link href="/scout" className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-300/60 hover:text-white">
            View Demo
          </Link>
        </div>
      </section>

      <section className="glass-panel section-reveal rounded-3xl p-8" style={{ "--reveal-delay": "0.08s" } as CSSProperties}>
        <h2 className="text-2xl font-semibold text-white md:text-[28px]">How It Works</h2>
        <div className="mt-6 grid gap-3">
          {PIPELINE_STEPS.map((step, index) => (
            <div key={step} className="surface-panel flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-200">{index + 1}</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section-reveal rounded-3xl border border-cyan-300/30 bg-cyan-500/10 p-8 text-center" style={{ "--reveal-delay": "0.12s" } as CSSProperties}>
        <h3 className="text-xl font-semibold text-white">Start scouting candidates now</h3>
        <p className="mt-2 text-sm text-cyan-100">Go from JD to ranked shortlist and intelligence reports in one workflow.</p>
        <Link href="/scout" className="neon-outline mt-5 inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5">
          Go to Scout Workspace
        </Link>
      </section>
    </main>
  );
}
