"use client";

"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CandidateCard } from "@/components/candidate-card";
import { JDInput } from "@/components/jd-input";
import { PipelineVisualization } from "@/components/pipeline-visualization";
import { RankingTable } from "@/components/ranking-table";
import { TalentMapChart } from "@/components/talent-map-chart";
import { usePipeline } from "@/lib/pipeline-context";
import type { CopilotAnswer, PipelineResult, RankedCandidate } from "@/types";

const DEFAULT_JD = `Machine Learning Engineer\n\nSkills:\nPython, LLMs, NLP, RAG, MLOps\nExperience: 3+ years\nLocation: Hyderabad or San Francisco\nResponsibilities: Build production-grade AI features and deploy LLM applications.`;

const PIPELINE_STEPS = [
  "Parsing Job Description",
  "Searching Talent Pool",
  "Evaluating Candidate Interest",
  "Calculating Hiring Risk",
  "Ranking Candidates",
  "Generating Intelligence",
];

type CopilotEntry = { question: string; answer: CopilotAnswer };

function TypewriterText({ text, speed = 14 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed]);
  return <span>{displayed}</span>;
}

export default function ScoutWorkspacePage() {
  const { setPipelineResult } = usePipeline();
  const [jd, setJd] = useState(DEFAULT_JD);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [selected, setSelected] = useState<RankedCandidate | null>(null);

  // Copilot — conversation history
  const [copilotQuestion, setCopilotQuestion] = useState("");
  const [copilotHistory, setCopilotHistory] = useState<CopilotEntry[]>([]);
  const [isCopilotLoading, setIsCopilotLoading] = useState(false);
  const copilotBottomRef = useRef<HTMLDivElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!isLoading) { setCurrentStep(0); return; }
    const timer = window.setInterval(() => setCurrentStep((prev) => (prev + 1) % PIPELINE_STEPS.length), 650);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  // Auto-scroll copilot to latest answer
  useEffect(() => {
    copilotBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [copilotHistory]);

  const topLocations = useMemo(() => (result?.talentMap ?? []).slice(0, 5), [result]);

  const pipelineDisplay = useMemo(() => {
    const traceMap = new Map((result?.trace ?? []).map((item) => [item.step, item.ms]));
    return [
      { name: "Parsing Job Description", traceLabel: "Parsing JD" },
      { name: "Searching Talent Pool", traceLabel: "Searching Talent" },
      { name: "Evaluating Candidate Interest", traceLabel: "Evaluating Interest" },
      { name: "Calculating Hiring Risk", traceLabel: "Ranking Candidates" },
      { name: "Ranking Candidates", traceLabel: "Ranking Candidates" },
      { name: "Generating Intelligence", traceLabel: "Generating Intelligence" },
    ].map((step, index) => ({
      name: step.name,
      completed: Boolean(result) || (!result && isLoading && index < currentStep),
      ms: traceMap.get(step.traceLabel),
    }));
  }, [currentStep, isLoading, result]);

  async function runOrchestration() {
    setIsLoading(true);
    setError(null);
    setCopilotHistory([]);

    try {
      const response = await fetch("/api/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jd, topK: 20 }),
      });

      const payload = (await response.json()) as PipelineResult & { error?: string };
      if (!response.ok) { setError(payload.error ?? "Unable to run pipeline"); return; }

      setResult(payload);
      setPipelineResult(payload);
      setSelected(payload.candidates[0] ?? null);
      // Persist for Aria chatbot across navigations
      try { sessionStorage.setItem("scoutai_pipeline", JSON.stringify(payload)); } catch { /* ignore */ }
    } catch {
      setError("Failed to connect to API routes. Check local server status.");
    } finally {
      setIsLoading(false);
    }
  }

  async function askCopilot(question?: string) {
    const q = (question ?? copilotQuestion).trim();
    if (!q || !result || isCopilotLoading) return;
    setCopilotQuestion("");
    setIsCopilotLoading(true);

    try {
      const response = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, result }),
      });

      const payload = (await response.json()) as CopilotAnswer & { error?: string };
      const answer: CopilotAnswer = response.ok
        ? { answer: payload.answer ?? "No answer returned.", supportingSignals: payload.supportingSignals ?? [] }
        : { answer: payload.error ?? "Copilot failed.", supportingSignals: [] };

      setCopilotHistory((prev) => [...prev, { question: q, answer }]);
    } catch {
      setCopilotHistory((prev) => [...prev, { question: q, answer: { answer: "Copilot request failed. Try again.", supportingSignals: [] } }]);
    } finally {
      setIsCopilotLoading(false);
    }
  }

  const quickChips = result?.candidates[0]
    ? [
        { label: "Ranking", items: [`Why is ${result.candidates[0].name} ranked #1?`, "Compare top 2", "Who has the highest score?"] },
        { label: "Fit & Skills", items: ["Best fit for immediate hire", "Skill gaps in top 3", "Strongest technical candidate"] },
        { label: "Risk & Outreach", items: ["Who has the lowest hiring risk?", `Draft outreach for ${result.candidates[0].name}`, "Who needs more screening?"] },
      ]
    : [];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-12 pt-24 sm:px-8 sm:pt-28">

      {/* JD Input */}
      <section className="section-reveal" style={{ "--reveal-delay": "0.04s" } as CSSProperties}>
        <JDInput value={jd} onChange={setJd} onSubmit={runOrchestration} isLoading={isLoading} />
        {error ? <p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p> : null}
      </section>

      {/* Pipeline status */}
      <section className="glass-panel section-reveal rounded-3xl p-5" style={{ "--reveal-delay": "0.08s" } as CSSProperties}>
        <h3 className="text-base font-semibold text-white">AI Pipeline</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pipelineDisplay.map((step, index) => (
            <div key={step.name} className="surface-panel flex items-center justify-between rounded-xl px-4 py-2.5 text-sm">
              <span className={step.completed ? "text-white" : "text-slate-400"}>
                {step.completed ? "✓ " : "· "}{step.name}
              </span>
              <span className="text-xs text-cyan-300">
                {step.ms !== undefined ? `${step.ms} ms` : isLoading && index === currentStep ? "running…" : "—"}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <PipelineVisualization
            steps={pipelineDisplay.map((item) => ({ name: item.name, completed: item.completed }))}
            currentStep={currentStep}
          />
        </div>
      </section>

      {result ? (
        <>
          {result.aiMode === "fallback" && (
            <p className="rounded-xl border border-yellow-400/35 bg-yellow-500/10 px-4 py-2.5 text-sm text-yellow-200">
              AI fallback mode active — add <code>GROQ_API_KEY</code> in <code>.env.local</code> and restart for live responses.
            </p>
          )}

          {/* ── Row 1: Full-width ranking table ── */}
          <section className="section-reveal" style={{ "--reveal-delay": "0.12s" } as CSSProperties}>
            <RankingTable candidates={result.candidates} onSelect={setSelected} selectedCandidateId={selected?.id} />
            {selected && (
              <div className="mt-3 flex justify-end">
                <Link href={`/candidates/${selected.id}`} className="rounded-lg border border-cyan-300/35 px-3 py-1.5 text-sm text-cyan-200 transition hover:bg-cyan-500/12">
                  Open Full Candidate Intelligence →
                </Link>
              </div>
            )}
          </section>

          {/* ── Row 2: Left sidebar + Wider Copilot ── */}
          <section className="section-reveal grid gap-6 lg:grid-cols-5" style={{ "--reveal-delay": "0.15s" } as CSSProperties}>

            {/* Left: Talent Map + AI Confidence (2/5 width) */}
            <div className="space-y-6 lg:col-span-2">
              <div className="glass-panel rounded-3xl p-5">
                <h3 className="text-base font-semibold text-white">Talent Map</h3>
                <p className="mt-1 text-xs text-slate-400">Location distribution across ranked candidates.</p>
                <div className="mt-4">
                  <TalentMapChart locations={topLocations} />
                </div>
              </div>

              <div className="glass-panel rounded-3xl p-5">
                <h3 className="text-base font-semibold text-white">Pipeline Summary</h3>
                <div className="mt-3 space-y-2 text-sm">
                  {[
                    { label: "Candidates searched", value: result.candidates.length },
                    { label: "Top score", value: result.candidates[0]?.finalScore ?? 0 },
                    { label: "Avg match", value: Math.round(result.candidates.reduce((s, c) => s + c.matchScore, 0) / result.candidates.length) },
                    { label: "Low risk", value: result.candidates.filter((c) => c.riskScore?.level === "low").length },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-slate-400">{label}</span>
                      <span className="font-semibold text-cyan-200">{value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-xs text-slate-500">
                  {result.parsedJD.role} · {result.parsedJD.minExperience}+ yrs · {result.parsedJD.skills.slice(0, 3).join(", ")}…
                </div>
              </div>
            </div>

            {/* Right: Recruiter Copilot (3/5 width — wider) */}
            <div id="copilot" className="glass-panel shimmer-border flex flex-col rounded-3xl p-6 lg:col-span-3">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-cyan-400 pulse-ring" />
                <h3 className="text-base font-semibold text-white">Recruiter Copilot</h3>
                {copilotHistory.length > 0 && (
                  <span className="ml-auto text-[11px] text-slate-500">{copilotHistory.length} question{copilotHistory.length > 1 ? "s" : ""} asked</span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400">Ask anything about the ranked candidates. Supports follow-up questions.</p>

              {/* Quick chips */}
              {quickChips.length > 0 && (
                <div className="mt-4 space-y-2.5">
                  {quickChips.map(({ label, items }) => (
                    <div key={label}>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {items.map((q) => (
                          <button key={q} type="button"
                            className="chip"
                            onClick={() => askCopilot(q)}
                            disabled={isCopilotLoading}
                          >{q}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Conversation history */}
              {copilotHistory.length > 0 && (
                <div className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-1">
                  {copilotHistory.map((entry, i) => {
                    const isLatest = i === copilotHistory.length - 1;
                    return (
                      <div key={i} className="space-y-2 copilot-answer">
                        <div className="ml-8 rounded-xl border border-cyan-300/25 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-100">
                          {entry.question}
                        </div>
                        <div className="surface-panel rounded-xl px-4 py-3">
                          <p className="text-sm leading-relaxed text-slate-100 whitespace-pre-wrap">
                            {isLatest ? <TypewriterText text={entry.answer.answer} /> : entry.answer.answer}
                          </p>
                          {entry.answer.supportingSignals.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {entry.answer.supportingSignals.map((signal) => (
                                <span key={signal} className="rounded-full border border-cyan-300/20 bg-cyan-500/8 px-2.5 py-0.5 text-[11px] text-cyan-300">
                                  {signal}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {isCopilotLoading && (
                    <div className="surface-panel rounded-xl px-4 py-3 text-sm text-slate-400">
                      <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-slate-500 border-t-cyan-400 mr-2" />
                      Thinking…
                    </div>
                  )}
                  <div ref={copilotBottomRef} />
                </div>
              )}

              {/* Input */}
              <div className="mt-4 flex gap-2">
                <input
                  className="flex-1 rounded-xl border border-white/15 bg-[#060b16]/90 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/20"
                  placeholder={copilotHistory.length ? "Ask a follow-up question…" : "Ask anything about the candidates…"}
                  value={copilotQuestion}
                  onChange={(e) => setCopilotQuestion(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) askCopilot(); }}
                  disabled={isCopilotLoading}
                />
                <button
                  className="neon-outline rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  type="button"
                  onClick={() => askCopilot()}
                  disabled={isCopilotLoading || !copilotQuestion.trim()}
                >
                  {isCopilotLoading
                    ? <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-slate-900" />
                    : "Ask"}
                </button>
              </div>
            </div>
          </section>

          {/* ── Row 3: Selected candidate detail ── */}
          {selected && (
            <section className="section-reveal" style={{ "--reveal-delay": "0.18s" } as CSSProperties}>
              <CandidateCard candidate={selected} />
            </section>
          )}
        </>
      ) : null}
    </main>
  );
}
