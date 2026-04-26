"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type SlimCandidate = {
  id: string;
  name: string;
  currentRole: string;
  location: string;
  experience: number;
  skills: string[];
  education: { college: string; degree: string; passoutYear: number };
  isUploaded?: boolean;
};

export default function CandidatePoolPage() {
  const [candidates, setCandidates] = useState<SlimCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("all");
  const [minExperience, setMinExperience] = useState(0);

  const fetchCandidates = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/candidates");
      const data = (await res.json()) as SlimCandidate[];
      setCandidates(data);
    } catch {
      // keep existing list on error
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchCandidates(); }, [fetchCandidates]);

  // Re-fetch when window regains focus (picks up new uploads)
  useEffect(() => {
    const handler = () => fetchCandidates();
    window.addEventListener("focus", handler);
    return () => window.removeEventListener("focus", handler);
  }, [fetchCandidates]);

  const locations = useMemo(
    () => ["all", ...Array.from(new Set(candidates.map((c) => c.location)))],
    [candidates],
  );

  const filtered = useMemo(() => {
    const lowered = search.toLowerCase();
    return candidates.filter((c) => {
      const matchesSearch =
        !search ||
        c.name.toLowerCase().includes(lowered) ||
        c.currentRole.toLowerCase().includes(lowered) ||
        c.skills.some((s) => s.toLowerCase().includes(lowered));
      const matchesLocation = location === "all" || c.location === location;
      const matchesExperience = c.experience >= minExperience;
      return matchesSearch && matchesLocation && matchesExperience;
    });
  }, [candidates, location, minExperience, search]);

  const uploadedCount = candidates.filter((c) => c.isUploaded).length;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-24 sm:px-8 sm:pt-28">
      {/* Header */}
      <section className="glass-panel shimmer-border rounded-3xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-white">Candidate Pool</h1>
            <p className="mt-1 text-sm text-slate-400">
              {isLoading ? "Loading…" : `${candidates.length} profiles${uploadedCount > 0 ? ` · ${uploadedCount} uploaded` : ""}`}. Match Score and Interest Score appear after running a JD search.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchCandidates}
              className="chip hover:border-cyan-300/60"
              title="Refresh to see newly uploaded candidates"
            >
              ↻ Refresh
            </button>
            <Link
              href="/upload"
              className="chip hover:border-cyan-300/60 hover:text-cyan-200"
            >
              + Upload CV
            </Link>
            <Link
              href="/scout"
              className="neon-outline micro-bounce rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5"
            >
              Run a Search →
            </Link>
          </div>
        </div>

        {/* Contextual notice */}
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-cyan-300/20 bg-cyan-500/8 px-4 py-3">
          <span className="mt-0.5 text-sm text-cyan-400">ℹ</span>
          <p className="text-xs leading-relaxed text-cyan-200">
            <strong className="text-cyan-100">Scores are JD-relative.</strong> Match Score, Interest Score, and Risk are computed by the AI pipeline against a specific Job Description. Go to{" "}
            <Link href="/scout" className="underline underline-offset-2 hover:text-white">Scout workspace</Link> to run the full pipeline and see ranked results.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <input
            className="rounded-xl border border-white/15 bg-[#060b16]/90 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/20"
            placeholder="Search by name, role, or skill…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="rounded-xl border border-white/15 bg-[#060b16]/90 px-3 py-2 text-sm text-slate-100 outline-none"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            {locations.map((item) => (
              <option key={item} value={item} className="bg-slate-900">
                {item === "all" ? "All locations" : item}
              </option>
            ))}
          </select>
          <select
            className="rounded-xl border border-white/15 bg-[#060b16]/90 px-3 py-2 text-sm text-slate-100 outline-none"
            value={String(minExperience)}
            onChange={(e) => setMinExperience(Number(e.target.value))}
          >
            <option value="0" className="bg-slate-900">Any experience</option>
            <option value="3" className="bg-slate-900">3+ years</option>
            <option value="5" className="bg-slate-900">5+ years</option>
            <option value="7" className="bg-slate-900">7+ years</option>
          </select>
        </div>
      </section>

      <p className="mt-4 text-sm text-slate-500">
        Showing <span className="text-slate-300">{filtered.length}</span> of {candidates.length} candidates
      </p>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-panel animate-pulse rounded-2xl p-5 h-44" />
          ))}
        </div>
      )}

      {/* Candidate grid */}
      {!isLoading && (
        <section className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((candidate) => (
            <Link
              key={candidate.id}
              href={`/candidates/${candidate.id}`}
              className="glass-panel hover-lift group rounded-2xl p-5 transition"
            >
              {/* Name + role + uploaded badge */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-white transition group-hover:text-cyan-100">{candidate.name}</h2>
                    {candidate.isUploaded && (
                      <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-violet-300">
                        Uploaded
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{candidate.currentRole}</p>
                </div>
              </div>

              {/* Location + exp */}
              <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
                <span>📍 {candidate.location}</span>
                <span>·</span>
                <span>{candidate.experience}y exp</span>
              </div>

              {/* Skills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {candidate.skills.slice(0, 5).map((skill) => (
                  <span key={skill} className="rounded-full border border-white/12 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                    {skill}
                  </span>
                ))}
                {candidate.skills.length > 5 && (
                  <span className="rounded-full border border-white/8 px-2 py-0.5 text-[11px] text-slate-500">
                    +{candidate.skills.length - 5}
                  </span>
                )}
              </div>

              {/* Education */}
              <p className="mt-3 text-xs text-slate-500">
                {candidate.education.college} · {candidate.education.passoutYear}
              </p>

              <p className="mt-3 text-[11px] text-cyan-400 opacity-0 transition group-hover:opacity-100">
                View profile →
              </p>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
