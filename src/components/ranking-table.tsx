"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { RankedCandidate } from "@/types";

type RankingTableProps = {
  candidates: RankedCandidate[];
  onSelect: (candidate: RankedCandidate) => void;
  selectedCandidateId?: string;
};

function exportCSV(candidates: RankedCandidate[]) {
  const header = ["Rank", "Name", "Role", "Location", "Experience", "Match", "Interest", "Risk", "Final Score", "Skills"];
  const rows = candidates.map((c) => [
    c.rank,
    c.name,
    c.currentRole,
    c.location,
    `${c.experience}y`,
    c.matchScore,
    c.interestScore,
    c.riskScore?.level ?? "n/a",
    c.finalScore,
    `"${c.skills.join(", ")}"`,
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `talent-shortlist-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function rankBadgeClass(rank: number): string {
  if (rank === 1) return "rank-gold";
  if (rank === 2) return "rank-silver";
  if (rank === 3) return "rank-bronze";
  return "bg-slate-700/60 text-slate-300";
}

function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-300";
  if (score >= 65) return "text-cyan-200";
  if (score >= 45) return "text-yellow-300";
  return "text-red-300";
}

function scoreBarColor(score: number): string {
  if (score >= 80) return "bg-gradient-to-r from-emerald-500 to-emerald-300";
  if (score >= 65) return "bg-gradient-to-r from-cyan-500 to-cyan-300";
  if (score >= 45) return "bg-gradient-to-r from-yellow-500 to-yellow-300";
  return "bg-gradient-to-r from-red-500 to-red-400";
}

function riskChip(candidate: RankedCandidate) {
  const level = candidate.riskScore?.level;
  if (!level) return <span className="text-slate-400">–</span>;
  const styles: Record<string, string> = {
    low: "bg-emerald-500/15 border-emerald-400/30 text-emerald-300",
    medium: "bg-yellow-500/15 border-yellow-400/30 text-yellow-300",
    high: "bg-red-500/15 border-red-400/30 text-red-300",
  };
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles[level]}`}>
      {level}
    </span>
  );
}

type ScoreBarProps = { score: number; delay: number };
function ScoreBar({ score, delay }: ScoreBarProps) {
  return (
    <div className="mt-1 score-bar-track w-16" style={{ "--bar-delay": `${delay}s` } as CSSProperties}>
      <div
        className={`score-bar-fill ${scoreBarColor(score)}`}
        style={{ width: `${score}%`, "--bar-delay": `${delay}s` } as CSSProperties}
      />
    </div>
  );
}

export function RankingTable({ candidates, onSelect, selectedCandidateId }: RankingTableProps) {
  return (
    <section className="glass-panel shimmer-border scan-line rounded-3xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Ranked Shortlist</h3>
          <p className="mt-0.5 text-xs text-slate-400">Final = 60% match + 40% interest</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-cyan-300/25 bg-cyan-400/8 px-3 py-1 text-xs text-cyan-300">
            {candidates.length} candidates
          </span>
          <button
            type="button"
            onClick={() => exportCSV(candidates)}
            className="chip hover:border-cyan-300/60"
            title="Download shortlist as CSV"
          >
            ↓ Export CSV
          </button>
        </div>
      </div>

      <div className="max-h-[28rem] overflow-y-auto rounded-xl">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 z-10 backdrop-blur-sm">
            <tr className="border-b border-white/15 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="px-3 py-2.5">Rank</th>
              <th className="px-3 py-2.5">Candidate</th>
              <th className="px-3 py-2.5">Match</th>
              <th className="px-3 py-2.5 hidden sm:table-cell">Interest</th>
              <th className="px-3 py-2.5 hidden md:table-cell">Risk</th>
              <th className="px-3 py-2.5">Final</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate, index) => {
              const active = selectedCandidateId === candidate.id;
              const rowDelay = Math.min(index * 0.05, 0.6);
              return (
                <tr
                  key={candidate.id}
                  className={`stagger-row group cursor-pointer border-b border-white/8 transition-all duration-200 ${
                    active
                      ? "bg-cyan-400/12 shadow-[inset_3px_0_0_0_rgba(34,211,238,0.6)]"
                      : "hover:bg-white/5 hover:shadow-[inset_3px_0_0_0_rgba(34,211,238,0.2)]"
                  }`}
                  style={{ "--row-delay": `${rowDelay}s` } as CSSProperties}
                  onClick={() => onSelect(candidate)}
                >
                  {/* Rank */}
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${rankBadgeClass(candidate.rank)}`}
                    >
                      {candidate.rank}
                    </span>
                  </td>

                  {/* Name + role */}
                  <td className="px-3 py-3">
                    <div className="font-medium text-white">{candidate.name}</div>
                    <div className="text-xs text-slate-400">{candidate.currentRole}</div>
                    <div className="mt-1 max-h-0 overflow-hidden text-xs text-slate-300 opacity-0 transition-all duration-300 group-hover:max-h-12 group-hover:opacity-100">
                      {candidate.skills.slice(0, 4).join(" · ")}
                    </div>
                  </td>

                  {/* Match */}
                  <td className="px-3 py-3">
                    <span className={`text-sm font-semibold ${scoreColor(candidate.matchScore)}`}>
                      {candidate.matchScore}
                    </span>
                    <ScoreBar score={candidate.matchScore} delay={rowDelay + 0.15} />
                  </td>

                  {/* Interest */}
                  <td className="hidden px-3 py-3 sm:table-cell">
                    <span className={`text-sm font-semibold ${scoreColor(candidate.interestScore)}`}>
                      {candidate.interestScore}
                    </span>
                    <ScoreBar score={candidate.interestScore} delay={rowDelay + 0.2} />
                  </td>

                  {/* Risk */}
                  <td className="hidden px-3 py-3 md:table-cell">{riskChip(candidate)}</td>

                  {/* Final */}
                  <td className="px-3 py-3">
                    <span className="gradient-text text-base font-bold">{candidate.finalScore}</span>
                    <ScoreBar score={candidate.finalScore} delay={rowDelay + 0.25} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
