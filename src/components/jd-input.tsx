"use client";

const PRESET_JDS: Record<string, string> = {
  "ML Engineer": `Machine Learning Engineer\n\nSkills: Python, LLMs, NLP, RAG, MLOps\nExperience: 3+ years\nLocation: Hyderabad or San Francisco\nResponsibilities: Build production-grade AI features and deploy LLM applications.`,
  "Backend Engineer": `Senior Backend Engineer\n\nSkills: TypeScript, Node.js, PostgreSQL, Docker, Kubernetes, AWS\nExperience: 4+ years\nLocation: Bangalore\nResponsibilities: Design scalable APIs, microservices architecture, and lead backend infrastructure.`,
  "Data Scientist": `Data Scientist\n\nSkills: Python, Statistics, A/B Testing, SQL, Spark, Recommendation Systems\nExperience: 2+ years\nLocation: Remote\nResponsibilities: Build predictive models, run experiments, and deliver actionable insights from large-scale data.`,
};

type JDInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
};

export function JDInput({ value, onChange, onSubmit, isLoading }: JDInputProps) {
  return (
    <section className="glass-panel shimmer-border hover-lift section-reveal rounded-3xl p-6" style={{ "--reveal-delay": "0.04s" } as React.CSSProperties}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">Job Description</h2>
          <p className="mt-1 text-sm text-slate-400">Paste a JD or pick a template to launch the AI scouting pipeline.</p>
        </div>
        <span className="rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
          AI pipeline ready
        </span>
      </div>

      {/* Preset chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {Object.entries(PRESET_JDS).map(([label, jd]) => (
          <button
            key={label}
            type="button"
            className={`chip ${value === jd ? "chip-active" : ""}`}
            onClick={() => onChange(jd)}
            disabled={isLoading}
          >
            {label}
          </button>
        ))}
        <span className="flex items-center pl-1 text-xs text-slate-500">or paste your own ↓</span>
      </div>

      <textarea
        className="mt-4 min-h-40 w-full rounded-2xl border border-white/15 bg-[#060b16]/90 p-4 text-sm text-slate-100 outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/25"
        placeholder="Machine Learning Engineer — Skills: Python, LLMs, NLP..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          className="neon-strong micro-bounce rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400 border-t-slate-900" />
              Running pipeline…
            </span>
          ) : (
            "Find Candidates →"
          )}
        </button>
        <span className="text-xs text-slate-500">
          parse → search → interest → rank → intelligence
        </span>
      </div>
    </section>
  );
}
