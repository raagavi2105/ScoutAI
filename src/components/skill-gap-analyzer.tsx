"use client";

import type { MatchBreakdown } from "@/types";

type SkillGapAnalyzerProps = {
  breakdown: MatchBreakdown;
};

export function SkillGapAnalyzer({ breakdown }: SkillGapAnalyzerProps) {
  const totalSkills = breakdown.skillMatches.length + breakdown.missingSkills.length;
  const matchPct = totalSkills ? Math.round((breakdown.skillMatches.length / totalSkills) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Coverage arc summary */}
      <div className="flex items-center gap-6">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
          <svg width="80" height="80" viewBox="0 0 80 80" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            <circle
              cx="40" cy="40" r="30" fill="none"
              stroke="#00d4ff" strokeWidth="8"
              strokeDasharray={`${(matchPct / 100) * 188.5} 188.5`}
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 6px #00d4ff99)", transition: "stroke-dasharray 1s cubic-bezier(0.34,1.56,0.64,1)" }}
            />
          </svg>
          <span className="absolute text-sm font-bold text-cyan-200">{matchPct}%</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Skill Coverage</p>
          <p className="mt-0.5 text-xs text-slate-400">
            {breakdown.skillMatches.length} matched · {breakdown.missingSkills.length} missing
          </p>
          <div className="mt-2 flex gap-2 text-[11px]">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
              {breakdown.experienceFit} exp fit
            </span>
            <span className="rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-cyan-300">
              {breakdown.locationFit} location
            </span>
          </div>
        </div>
      </div>

      {/* Matched skills */}
      {breakdown.skillMatches.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">Matched Skills</p>
          <div className="flex flex-wrap gap-2">
            {breakdown.skillMatches.map((skill) => (
              <span key={skill}
                className="flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1 text-xs font-medium text-emerald-300">
                <span className="text-emerald-400">✓</span>
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Missing skills */}
      {breakdown.missingSkills.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-red-400">Missing Skills</p>
          <div className="flex flex-wrap gap-2">
            {breakdown.missingSkills.map((skill) => (
              <span key={skill}
                className="flex items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300">
                <span className="text-red-400">✗</span>
                {skill}
              </span>
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-yellow-400/25 bg-yellow-500/8 px-4 py-2.5 text-xs text-yellow-200">
            <strong>Training gap:</strong> {breakdown.missingSkills.length} skill{breakdown.missingSkills.length !== 1 ? "s" : ""} to develop before role readiness.
          </div>
        </div>
      )}

      {/* Notes */}
      {breakdown.notes.length > 0 && (
        <div className="space-y-1">
          {breakdown.notes.map((note) => (
            <p key={note} className="text-xs text-slate-400">· {note}</p>
          ))}
        </div>
      )}
    </div>
  );
}
