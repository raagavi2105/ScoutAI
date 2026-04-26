"use client";

import { useMemo } from "react";
import { loadCandidates } from "@/lib/candidate-store";
import { AnimatedNumber, DonutChart, HistogramChart } from "@/components/charts";

const SKILL_CATEGORIES: Record<string, string> = {
  Python: "ml", LLMs: "ml", NLP: "ml", RAG: "ml", PyTorch: "ml", TensorFlow: "ml",
  LangChain: "ml", LangGraph: "ml", "Prompt Engineering": "ml", "Computer Vision": "ml",
  "Fine-tuning": "ml", "Recommendation Systems": "ml", Statistics: "ml", "A/B Testing": "ml",
  FastAPI: "backend", Django: "backend", "Node.js": "backend", TypeScript: "backend",
  Java: "backend", Golang: "backend", gRPC: "backend", "REST APIs": "backend",
  GraphQL: "backend", Microservices: "backend",
  SQL: "data", Postgres: "data", MongoDB: "data", Redis: "data", Elasticsearch: "data",
  Kafka: "data", Spark: "data", Airflow: "data", "Data Engineering": "data", "Vector DB": "data",
  Docker: "cloud", Kubernetes: "cloud", AWS: "cloud", GCP: "cloud", Azure: "cloud",
  "CI/CD": "cloud", Terraform: "cloud", MLOps: "cloud",
};

const CATEGORY_META = {
  ml: { label: "AI / ML", color: "#00d4ff", glow: "#00d4ff" },
  backend: { label: "Backend", color: "#a78bfa", glow: "#a78bfa" },
  data: { label: "Data", color: "#34d399", glow: "#34d399" },
  cloud: { label: "Cloud / DevOps", color: "#fb923c", glow: "#fb923c" },
};

export default function InsightsPage() {
  const candidates = useMemo(() => loadCandidates(), []);
  const total = candidates.length;

  const avgExp = useMemo(
    () => total ? +(candidates.reduce((s, c) => s + c.experience, 0) / total).toFixed(1) : 0,
    [candidates, total],
  );

  // Experience histogram (2–10 years)
  const expHistogram = useMemo(() => {
    const map = new Map<number, number>();
    for (const c of candidates) map.set(c.experience, (map.get(c.experience) ?? 0) + 1);
    return Array.from({ length: 9 }, (_, i) => ({ label: `${i + 2}y`, value: map.get(i + 2) ?? 0 }));
  }, [candidates]);

  // Skill frequency
  const skillData = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of candidates) for (const s of c.skills) map.set(s, (map.get(s) ?? 0) + 1);
    return [...map.entries()]
      .map(([skill, count]) => ({ skill, count, cat: SKILL_CATEGORIES[skill] ?? "other" }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 24);
  }, [candidates]);

  const maxSkillCount = Math.max(...skillData.map((s) => s.count), 1);

  // Top skills by category for the bar chart
  const topSkills = skillData.slice(0, 10);

  // Role distribution
  const roleData = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of candidates) map.set(c.currentRole, (map.get(c.currentRole) ?? 0) + 1);
    return [...map.entries()]
      .map(([role, count]) => ({ role, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [candidates]);
  const maxRoleCount = Math.max(...roleData.map((r) => r.count), 1);

  // Location distribution
  const locationData = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of candidates) map.set(c.location, (map.get(c.location) ?? 0) + 1);
    return [...map.entries()]
      .map(([loc, count]) => ({ loc, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [candidates]);

  // Skill category breakdown for donut
  const catBreakdown = useMemo(() => {
    const map: Record<string, number> = { ml: 0, backend: 0, data: 0, cloud: 0 };
    for (const { cat, count } of skillData) {
      if (cat in map) map[cat] += count;
    }
    return Object.entries(map).map(([cat, count]) => ({
      label: CATEGORY_META[cat as keyof typeof CATEGORY_META]?.label ?? cat,
      value: count,
      color: CATEGORY_META[cat as keyof typeof CATEGORY_META]?.color ?? "#888",
      glow: CATEGORY_META[cat as keyof typeof CATEGORY_META]?.glow,
    }));
  }, [skillData]);

  const totalSkillOccurrences = catBreakdown.reduce((s, c) => s + c.value, 0);

  if (!total) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-24 sm:px-8 sm:pt-28">
        <div className="glass-panel rounded-3xl p-8 text-center text-slate-400">No candidate data available.</div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-24 sm:px-8 sm:pt-28 space-y-8">

      {/* ── Header ── */}
      <div className="section-reveal">
        <p className="text-xs uppercase tracking-[0.16em] text-cyan-400">Talent Intelligence</p>
        <h1 className="mt-2 text-4xl font-semibold text-white">Pool Insights</h1>
        <p className="mt-1 text-sm text-slate-400">Real-time analytics across {total} candidate profiles in the talent database.</p>
      </div>

      {/* ── KPI Cards ── */}
      <section className="section-reveal grid gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ "--reveal-delay": "0.06s" } as React.CSSProperties}>
        {[
          { label: "Total Candidates", value: total, suffix: "", accent: "#00d4ff", icon: "◈" },
          { label: "Avg Experience", value: avgExp, suffix: "y", accent: "#a78bfa", icon: "⧖" },
          { label: "Unique Skills", value: skillData.length, suffix: "+", accent: "#34d399", icon: "⬡" },
          { label: "Locations", value: locationData.length, suffix: "", accent: "#fb923c", icon: "◉" },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-panel shimmer-border rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute -right-3 -top-3 text-5xl opacity-8 select-none" style={{ color: kpi.accent }}>
              {kpi.icon}
            </div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">{kpi.label}</p>
            <p className="mt-2 text-4xl font-bold" style={{ color: kpi.accent }}>
              <AnimatedNumber value={Number(kpi.value)} suffix={kpi.suffix} />
            </p>
            <div className="mt-3 h-px w-full" style={{ background: `linear-gradient(90deg, ${kpi.accent}40, transparent)` }} />
          </div>
        ))}
      </section>

      {/* ── Row 2: Experience histogram + Skill category donut + Location bars ── */}
      <section className="section-reveal grid gap-6 lg:grid-cols-3" style={{ "--reveal-delay": "0.1s" } as React.CSSProperties}>

        {/* Experience Distribution */}
        <div className="glass-panel rounded-3xl p-6">
          <h2 className="text-base font-semibold text-white">Experience Distribution</h2>
          <p className="mt-0.5 text-xs text-slate-400">Years of experience across the pool</p>
          <div className="mt-6">
            <HistogramChart data={expHistogram} height={130} barColor="#00d4ff" />
          </div>
          <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
            <span>Min: 2y</span>
            <span className="flex-1 h-px bg-white/10" />
            <span className="text-cyan-300">{avgExp}y avg</span>
            <span className="flex-1 h-px bg-white/10" />
            <span>Max: 10y</span>
          </div>
        </div>

        {/* Skill Category Donut */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col items-center">
          <h2 className="w-full text-base font-semibold text-white">Skill Breakdown</h2>
          <p className="w-full mt-0.5 text-xs text-slate-400">By technology domain</p>
          <div className="mt-4">
            <DonutChart
              segments={catBreakdown}
              size={170}
              strokeWidth={20}
              label={String(totalSkillOccurrences)}
              sublabel="total skills"
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 w-full">
            {catBreakdown.map((seg) => (
              <div key={seg.label} className="flex items-center gap-2 text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: seg.color, boxShadow: `0 0 6px ${seg.color}` }} />
                <span className="text-slate-300">{seg.label}</span>
                <span className="ml-auto text-slate-400">{Math.round((seg.value / totalSkillOccurrences) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Location Distribution */}
        <div className="glass-panel rounded-3xl p-6">
          <h2 className="text-base font-semibold text-white">Location Clusters</h2>
          <p className="mt-0.5 text-xs text-slate-400">Talent distribution by city</p>
          <div className="mt-5 space-y-3">
            {locationData.map((item, i) => {
              const pct = Math.round((item.count / total) * 100);
              const colors = ["#00d4ff", "#a78bfa", "#34d399", "#fb923c", "#f472b6", "#facc15"];
              return (
                <div key={item.loc}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-200">{item.loc}</span>
                    <span className="text-slate-400">{item.count} · {pct}%</span>
                  </div>
                  <div className="score-bar-track">
                    <div
                      className="score-bar-fill rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${colors[i]}, ${colors[i]}aa)`,
                        boxShadow: `0 0 8px ${colors[i]}55`,
                        "--bar-delay": `${0.1 + i * 0.08}s`,
                      } as React.CSSProperties}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Row 3: Top skills + Role breakdown ── */}
      <section className="section-reveal grid gap-6 lg:grid-cols-2" style={{ "--reveal-delay": "0.14s" } as React.CSSProperties}>

        {/* Top Skills Frequency */}
        <div className="glass-panel rounded-3xl p-6">
          <h2 className="text-base font-semibold text-white">Top Skills by Frequency</h2>
          <p className="mt-0.5 text-xs text-slate-400">Candidates with this skill in their profile</p>
          <div className="mt-5 space-y-2.5">
            {topSkills.map((entry, i) => {
              const pct = Math.round((entry.count / maxSkillCount) * 100);
              const meta = CATEGORY_META[entry.cat as keyof typeof CATEGORY_META];
              const color = meta?.color ?? "#94a3b8";
              return (
                <div key={entry.skill} className="group flex items-center gap-3">
                  <span className="w-4 text-[11px] text-slate-500 text-right">{i + 1}</span>
                  <span className="w-32 shrink-0 text-sm text-slate-200 truncate">{entry.skill}</span>
                  <div className="flex-1 score-bar-track">
                    <div
                      className="score-bar-fill rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${color}, ${color}88)`,
                        boxShadow: `0 0 8px ${color}44`,
                        "--bar-delay": `${0.05 + i * 0.06}s`,
                      } as React.CSSProperties}
                    />
                  </div>
                  <span className="w-8 text-right text-xs text-slate-400">{entry.count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Role Distribution */}
        <div className="glass-panel rounded-3xl p-6">
          <h2 className="text-base font-semibold text-white">Role Distribution</h2>
          <p className="mt-0.5 text-xs text-slate-400">Breakdown of current roles in the talent pool</p>
          <div className="mt-5 space-y-3">
            {roleData.map((item, i) => {
              const pct = Math.round((item.count / total) * 100);
              const w = Math.round((item.count / maxRoleCount) * 100);
              return (
                <div key={item.role} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 truncate max-w-[70%]">{item.role}</span>
                    <span className="text-slate-400 shrink-0">{item.count} · {pct}%</span>
                  </div>
                  <div className="score-bar-track">
                    <div
                      className="score-bar-fill rounded-full"
                      style={{
                        width: `${w}%`,
                        background: "linear-gradient(90deg, #a78bfa, #7c3aed88)",
                        boxShadow: "0 0 8px #a78bfa44",
                        "--bar-delay": `${0.05 + i * 0.07}s`,
                      } as React.CSSProperties}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Row 4: Skill cloud ── */}
      <section className="glass-panel section-reveal rounded-3xl p-6" style={{ "--reveal-delay": "0.18s" } as React.CSSProperties}>
        <h2 className="text-base font-semibold text-white">Skill Cloud</h2>
        <p className="mt-0.5 text-xs text-slate-400">All skills in the pool — size indicates frequency</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {skillData.map((entry) => {
            const meta = CATEGORY_META[entry.cat as keyof typeof CATEGORY_META];
            const color = meta?.color ?? "#94a3b8";
            const sizePct = entry.count / maxSkillCount;
            const fontSize = 10 + Math.round(sizePct * 8);
            const opacity = 0.5 + sizePct * 0.5;
            return (
              <span
                key={entry.skill}
                className="rounded-full border px-3 py-1 font-medium transition hover:scale-110 cursor-default"
                style={{
                  fontSize,
                  color,
                  borderColor: `${color}40`,
                  backgroundColor: `${color}10`,
                  opacity,
                  boxShadow: sizePct > 0.6 ? `0 0 12px ${color}30` : "none",
                }}
                title={`${entry.skill}: ${entry.count} candidates`}
              >
                {entry.skill}
              </span>
            );
          })}
        </div>
      </section>

    </main>
  );
}
