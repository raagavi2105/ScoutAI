"use client";

import Link from "next/link";
import { useState } from "react";

type ParsedCandidate = {
  id: string;
  name: string;
  currentRole: string;
  skills: string[];
  experience: number;
  location: string;
};

const EXAMPLE = `Sneha Patel
Senior ML Engineer — Hyderabad

Experience: 5 years
Currently at Swiggy building LLM-based search and recommendation systems.

Skills: Python, LangChain, LangGraph, PyTorch, RAG, FastAPI, AWS, Docker, MLOps, SQL

Education: B.Tech Computer Science, IIT Madras, 2019`;

export default function UploadPage() {
  const [text, setText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [result, setResult] = useState<ParsedCandidate | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleParse() {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length < 50) {
      setError("Please paste at least 50 characters of resume text.");
      return;
    }
    setIsParsing(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/upload-candidate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const data = (await res.json()) as { success?: boolean; candidate?: ParsedCandidate; error?: string };
      if (!res.ok || !data.success || !data.candidate) {
        setError(data.error ?? "AI parsing failed. Make sure the text is a real resume.");
      } else {
        setResult(data.candidate);
        setText("");
      }
    } catch {
      setError("Network error — check the dev server is running.");
    } finally {
      setIsParsing(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 pb-16 pt-24 sm:pt-32">

      {/* Page header */}
      <div className="section-reveal mb-10 text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-cyan-400">Talent Pool</p>
        <h1 className="mt-3 text-5xl font-semibold text-white">Add a Candidate</h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-slate-400">
          Paste resume text and our AI will extract the profile — name, role, skills, education — and add them to the talent pool in seconds.
        </p>
      </div>

      {/* Success state */}
      {result && (
        <div className="glass-panel shimmer-border copilot-answer mb-8 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 pulse-ring" />
            <span className="text-sm font-semibold text-emerald-300">Successfully added to talent pool</span>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-white">{result.name}</h2>
              <p className="mt-1 text-sm text-slate-400">
                {result.currentRole} &nbsp;·&nbsp; {result.location} &nbsp;·&nbsp; {result.experience} years experience
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/scout" className="neon-outline rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5">
                Run a Search →
              </Link>
              <Link href="/candidates" className="chip hover:border-cyan-300/60 hover:text-cyan-200 text-sm py-2 px-4">
                View Pool
              </Link>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {result.skills.map((s) => (
              <span key={s} className="rounded-full border border-cyan-300/20 bg-cyan-500/8 px-3 py-1 text-xs text-cyan-300">{s}</span>
            ))}
          </div>
          <button type="button" onClick={() => setResult(null)} className="mt-4 text-xs text-slate-500 hover:text-slate-300 transition">
            + Add another candidate
          </button>
        </div>
      )}

      {/* Main paste area */}
      {!result && (
        <div className="glass-panel shimmer-border rounded-3xl p-8">
          <div className="flex items-center justify-between mb-2">
            <label className="text-base font-semibold text-white">Resume Text</label>
            <button
              type="button"
              onClick={() => setText(EXAMPLE)}
              className="chip text-[11px] hover:border-cyan-300/60"
            >
              Load example
            </button>
          </div>
          <p className="text-sm text-slate-400 mb-5">
            Copy from a PDF viewer, LinkedIn, Word doc, or any other source.
          </p>

          <textarea
            className="w-full rounded-2xl border border-white/12 bg-[#04080f]/80 p-5 text-sm leading-relaxed text-slate-200 outline-none transition focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/15"
            style={{ minHeight: "340px", resize: "vertical" }}
            placeholder={`Paste the full resume here…\n\nFor best results include:\n  • Candidate's full name\n  • Current role and company\n  • Years of experience\n  • Skills list\n  • Education with graduation year\n  • Location (city)`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          {/* Char count */}
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>{text.length > 0 ? `${text.length} characters` : "Minimum 50 characters required"}</span>
            {text.length > 0 && (
              <button type="button" onClick={() => setText("")} className="hover:text-slate-300 transition">Clear</button>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-2xl border border-red-400/25 bg-red-500/8 px-5 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleParse}
            disabled={isParsing || text.trim().length < 50}
            className="neon-strong mt-6 w-full rounded-2xl bg-white py-3.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isParsing ? (
              <span className="flex items-center justify-center gap-2.5">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-slate-900" />
                Parsing with AI…
              </span>
            ) : (
              "Parse & Add to Pool →"
            )}
          </button>
        </div>
      )}

      {/* Tips row */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Name first", "Put the full name on the first line for reliable extraction."],
          ["List skills", '"Skills: Python, Docker" works better than burying them in paragraphs.'],
          ["State experience", '"5 years" or "2019–2024" gives an accurate experience count.'],
          ["Include location", '"Based in Hyderabad" improves location-fit scoring in searches.'],
        ].map(([title, desc]) => (
          <div key={title as string} className="surface-panel rounded-2xl p-4">
            <p className="text-xs font-semibold text-cyan-300">{title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{desc}</p>
          </div>
        ))}
      </div>

    </main>
  );
}