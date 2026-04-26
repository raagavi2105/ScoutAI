"use client";

import { useState } from "react";
import type { RankedCandidate } from "@/types";
import { IntelligenceReportCard } from "./intelligence-report-card";
import { RiskScoreBadge } from "./risk-score-badge";
import { SkillGapAnalyzer } from "./skill-gap-analyzer";
import { RadarChart, RingGauge } from "./charts";

type Tab = "overview" | "skills" | "intelligence" | "analytics" | "conversation";

type CandidateCardProps = {
  candidate: RankedCandidate;
};

export function CandidateCard({ candidate }: CandidateCardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const radarDimensions = [
    { label: "Match", value: candidate.matchScore },
    { label: "Interest", value: candidate.interestScore },
    {
      label: "Skills",
      value: Math.round(
        (candidate.breakdown.skillMatches.length /
          Math.max(candidate.breakdown.skillMatches.length + candidate.breakdown.missingSkills.length, 1)) * 100,
      ),
    },
    {
      label: "Exp Fit",
      value: candidate.breakdown.experienceFit === "strong" ? 90 : candidate.breakdown.experienceFit === "partial" ? 58 : 22,
    },
    {
      label: "Location",
      value: candidate.breakdown.locationFit === "strong" ? 90 : candidate.breakdown.locationFit === "partial" ? 58 : 22,
    },
  ];

  const hasConversation = Array.isArray(candidate.conversation) && candidate.conversation.length > 0;

  const tabs: { key: Tab; label: string; show: boolean }[] = [
    { key: "overview", label: "Overview", show: true },
    { key: "skills", label: "Skills", show: true },
    { key: "conversation", label: "Conversation", show: hasConversation },
    { key: "intelligence", label: "Intelligence", show: !!candidate.intelligenceReport },
    { key: "analytics", label: "Analytics", show: true },
  ];

  return (
    <section className="glass-panel shimmer-border fade-up rounded-3xl p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
              candidate.rank === 1 ? "rank-gold" : candidate.rank === 2 ? "rank-silver" : candidate.rank === 3 ? "rank-bronze" : "bg-slate-700/60 text-slate-300"
            }`}>
              #{candidate.rank}
            </span>
            <h3 className="text-xl font-semibold text-white">{candidate.name}</h3>
          </div>
          <p className="mt-1 text-sm text-slate-400">{candidate.currentRole} · {candidate.location} · {candidate.experience}y exp</p>
        </div>
        {candidate.riskScore && <RiskScoreBadge riskScore={candidate.riskScore} />}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-300">{candidate.profileSummary}</p>

      {/* Quick score pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { label: "Match", value: candidate.matchScore, color: "border-cyan-400/30 bg-cyan-500/12 text-cyan-200" },
          { label: "Interest", value: candidate.interestScore, color: "border-emerald-400/30 bg-emerald-500/12 text-emerald-200" },
          { label: "Final", value: candidate.finalScore, color: "border-violet-400/30 bg-violet-500/12 text-violet-200" },
        ].map(({ label, value, color }) => (
          <span key={label} className={`rounded-full border px-3 py-1 text-sm font-semibold ${color}`}>
            {label}: {value}
          </span>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-5 flex gap-1 rounded-xl border border-white/10 bg-white/4 p-1">
        {tabs.filter((t) => t.show).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "bg-cyan-400/20 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.2)]"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="mt-5 space-y-4">

        {/* ── Overview ── */}
        {activeTab === "overview" && (
          <>
            <div className="grid gap-3 text-sm text-slate-200 sm:grid-cols-2">
              <div className="surface-panel rounded-2xl p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Education</div>
                <div className="font-medium text-white">{candidate.education.degree}</div>
                <div className="mt-0.5 text-slate-300">{candidate.education.college}</div>
                <div className="mt-0.5 text-xs text-slate-400">Class of {candidate.education.passoutYear}</div>
              </div>
              <div className="surface-panel rounded-2xl p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Experience</div>
                <div className="font-medium text-white">{candidate.experience} years total</div>
                <div className="mt-0.5 text-slate-300">{candidate.currentRole}</div>
                <div className="mt-0.5 text-xs text-slate-400">{candidate.location}</div>
              </div>
            </div>

            <div className="surface-panel rounded-2xl p-4">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Work History</div>
              <ul className="space-y-2 text-sm">
                {candidate.rolesWorkedAs.map((entry) => (
                  <li key={`${entry.role}-${entry.years}`} className="rounded-xl border border-white/10 bg-[#091225]/70 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white">{entry.role}</span>
                      <span className="text-xs text-slate-400">{entry.years}y</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{entry.highlights.join(" ")}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-panel rounded-2xl p-4">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Certifications</div>
              <ul className="space-y-1.5 text-sm">
                {candidate.certifications.map((cert) => (
                  <li key={`${cert.name}-${cert.year}`} className="flex items-center gap-2">
                    <span className="text-cyan-400">◆</span>
                    <span className="text-slate-200">{cert.name}</span>
                    <span className="ml-auto text-xs text-slate-400">{cert.issuer} · {cert.year}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="neon-outline rounded-2xl border border-cyan-400/25 bg-cyan-500/8 p-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-cyan-400">AI Outreach Message</div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-cyan-100">{candidate.outreachMessage}</p>
            </div>
          </>
        )}

        {/* ── Skills ── */}
        {activeTab === "skills" && (
          <div className="surface-panel rounded-2xl p-4">
            <SkillGapAnalyzer breakdown={candidate.breakdown} />
          </div>
        )}

        {/* ── Conversation ── */}
        {activeTab === "conversation" && hasConversation && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 pulse-ring" />
              <p className="text-xs text-slate-400">Simulated recruiter–candidate conversation used to assess interest signal</p>
            </div>
            <div className="space-y-3">
              {candidate.conversation!.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-3 ${msg.role === "recruiter" ? "" : "flex-row-reverse"}`}
                >
                  {/* Avatar */}
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    msg.role === "recruiter"
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/30"
                      : "bg-violet-500/20 text-violet-300 border border-violet-400/30"
                  }`}>
                    {msg.role === "recruiter" ? "R" : "C"}
                  </div>
                  {/* Bubble */}
                  <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "recruiter"
                      ? "rounded-tl-sm border border-cyan-400/20 bg-cyan-500/10 text-cyan-100"
                      : "rounded-tr-sm border border-violet-400/20 bg-violet-500/10 text-violet-100"
                  }`}>
                    {msg.message}
                  </div>
                </div>
              ))}
            </div>
            {/* Interest score legend */}
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 px-4 py-2.5 text-xs text-slate-400">
              <span className="font-medium text-white">Interest Score: {candidate.interestScore}</span>
              <span>·</span>
              <span>{candidate.reasoning}</span>
            </div>
          </div>
        )}

        {/* ── Intelligence ── */}
        {activeTab === "intelligence" && candidate.intelligenceReport && (
          <div className="surface-panel rounded-2xl p-4">
            <IntelligenceReportCard report={candidate.intelligenceReport} />
          </div>
        )}

        {/* ── Analytics ── */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="glass-panel rounded-2xl p-5">
              <h4 className="text-sm font-semibold text-white">Score Radar</h4>
              <p className="mt-0.5 text-xs text-slate-400">5-dimension fit analysis against the parsed JD</p>
              <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                <RadarChart size={220} dimensions={radarDimensions} />
                <div className="flex flex-wrap justify-center gap-4 sm:justify-start">
                  {radarDimensions.map((d, i) => {
                    const colors = ["#00d4ff", "#34d399", "#a78bfa", "#fb923c", "#f472b6"];
                    return <RingGauge key={d.label} value={d.value} size={72} color={colors[i]} label={d.label} />;
                  })}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <h4 className="text-sm font-semibold text-white">Dimension Breakdown</h4>
              <div className="mt-4 space-y-3">
                {radarDimensions.map((d, i) => {
                  const colors = ["#00d4ff", "#34d399", "#a78bfa", "#fb923c", "#f472b6"];
                  return (
                    <div key={d.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">{d.label}</span>
                        <span style={{ color: colors[i] }} className="font-semibold">{d.value}</span>
                      </div>
                      <div className="score-bar-track">
                        <div
                          className="score-bar-fill rounded-full"
                          style={{
                            width: `${d.value}%`,
                            background: `linear-gradient(90deg, ${colors[i]}, ${colors[i]}88)`,
                            boxShadow: `0 0 8px ${colors[i]}55`,
                            "--bar-delay": `${0.05 + i * 0.1}s`,
                          } as React.CSSProperties}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
