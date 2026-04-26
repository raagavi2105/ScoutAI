"use client";

import { useState, useMemo } from "react";
import { usePipeline } from "@/lib/pipeline-context";
import type { PipelineResult } from "@/types";

type UiMessage = {
  role: "user" | "assistant";
  content: string;
  fallback?: boolean;
};

function buildCandidateSummary(result: PipelineResult): string {
  const jd = `Job: ${result.parsedJD.role} | Skills: ${result.parsedJD.skills.join(", ")} | Min exp: ${result.parsedJD.minExperience}+y`;
  const lines = result.candidates.slice(0, 10).map((c) =>
    [
      `#${c.rank} ${c.name} | Final:${c.finalScore} Match:${c.matchScore} Interest:${c.interestScore}`,
      `  ${c.currentRole} | ${c.experience}y | ${c.location}`,
      `  Skills: ${c.skills.join(", ")}`,
      `  Matched: ${c.breakdown.skillMatches.join(", ") || "none"} | Missing: ${c.breakdown.missingSkills.join(", ") || "none"}`,
      `  Risk: ${c.riskScore?.level ?? "?"} (${c.riskScore?.percentage ?? 0}%) | ${c.reasoning}`,
    ].join("\n"),
  );
  return `${jd}\n\n${lines.join("\n\n")}`;
}

function buildSuggestions(result: PipelineResult | null): string[] {
  if (!result?.candidates.length) {
    return ["Who are the top candidates?", "Explain the scoring model", "What makes a strong match?"];
  }
  const top = result.candidates[0];
  const second = result.candidates[1];
  return [
    `Why is ${top.name} ranked #1?`,
    second ? `Compare ${top.name} vs ${second.name}` : "Who has the lowest risk?",
    `Draft outreach for ${top.name}`,
    "Who has the lowest hiring risk?",
  ];
}

export function AIChatPopup() {
  const { pipelineResult } = usePipeline();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      role: "assistant",
      content: "Hi, I'm Aria. Run a talent search and I can answer questions about your shortlist — fit, risk, outreach, or ranking rationale.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const suggestions = useMemo(() => buildSuggestions(pipelineResult), [pipelineResult]);
  const canSend = input.trim().length > 0 && !isLoading;

  async function sendMessage(messageText?: string) {
    const content = (messageText ?? input).trim();
    if (!content || isLoading) return;

    const userMessage: UiMessage = { role: "user", content };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          messages: nextMessages.slice(-10),
          candidateSummary: pipelineResult ? buildCandidateSummary(pipelineResult) : undefined,
        }),
      });

      const payload = (await response.json()) as { answer?: string; error?: string; fallback?: boolean };
      const reply = payload.answer ?? payload.error ?? "No response received.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply, fallback: payload.fallback }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Connection error. Please check the server.", fallback: true }]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-2.5">
      {/* Panel */}
      {isOpen && (
        <div className="aria-panel flex h-[520px] w-80 flex-col overflow-hidden rounded-2xl sm:w-[340px]">
          {/* Header */}
          <div className="aria-header flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="aria-avatar flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white">
                A
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-semibold text-white">Aria</span>
                  <span className="aria-badge">Recruiting AI</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-none mt-0.5">
                  {pipelineResult ? `${pipelineResult.candidates.length} candidates in context` : "No search loaded"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition hover:text-slate-300"
              aria-label="Close"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-[13px] leading-relaxed ${
                    msg.role === "user"
                      ? "aria-msg-user"
                      : "aria-msg-ai"
                  }`}
                >
                  <span className="whitespace-pre-wrap">{msg.content}</span>
                  {msg.fallback && (
                    <span className="mt-1 block text-[10px] text-slate-500">· from pipeline data</span>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="aria-msg-ai rounded-xl px-3 py-2.5">
                  <div className="flex gap-1">
                    <span className="aria-dot" style={{ animationDelay: "0ms" }} />
                    <span className="aria-dot" style={{ animationDelay: "150ms" }} />
                    <span className="aria-dot" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick chips */}
          <div className="px-4 pb-2">
            <div className="flex flex-wrap gap-1.5">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  disabled={isLoading}
                  className="aria-chip"
                >
                  {s.length > 28 ? s.slice(0, 26) + "…" : s}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="aria-input-row px-3 pb-3">
            <div className="flex items-end gap-2">
              <textarea
                className="aria-textarea flex-1"
                rows={1}
                placeholder="Ask about candidates, fit, or outreach…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              />
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={!canSend}
                className="aria-send-btn"
                aria-label="Send"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 13L13 7 1 1v4.5L9 7l-8 1.5V13z" fill="currentColor"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Launch button — robot circle */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="group relative flex flex-col items-center gap-1"
        title="Chat with Aria"
      >
        <span className="absolute inset-0 rounded-full pulse-ring opacity-50" />
        <span className="chatbot-launch relative flex h-14 w-14 items-center justify-center rounded-full border border-cyan-300/50 bg-[#081327]/95 transition hover:-translate-y-0.5">
          {isOpen ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 3l12 12M15 3L3 15" stroke="#67e8f9" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <rect x="7" y="9" width="16" height="13" rx="3" fill="none" stroke="#00d4ff" strokeWidth="1.4"/>
              <circle cx="11.5" cy="14.5" r="1.8" fill="#00d4ff" opacity="0.9"/>
              <circle cx="18.5" cy="14.5" r="1.8" fill="#00d4ff" opacity="0.9"/>
              <path d="M11 18.5h8" stroke="#00d4ff" strokeWidth="1.2" strokeLinecap="round"/>
              <line x1="15" y1="9" x2="15" y2="5.5" stroke="#00d4ff" strokeWidth="1.2" strokeLinecap="round"/>
              <circle cx="15" cy="4.5" r="1.2" fill="#00d4ff"/>
              <rect x="4" y="13" width="2.5" height="4" rx="1" fill="#00d4ff" opacity="0.6"/>
              <rect x="23.5" y="13" width="2.5" height="4" rx="1" fill="#00d4ff" opacity="0.6"/>
            </svg>
          )}
          {!isOpen && pipelineResult && (
            <span className="aria-count">{pipelineResult.candidates.length}</span>
          )}
        </span>
        <span className="rounded-full border border-cyan-300/25 bg-[#081327]/90 px-2 py-0.5 text-[10px] font-medium text-cyan-300 shadow-sm">
          {pipelineResult ? "Aria · ready" : "Happy to assist!"}
        </span>
      </button>
    </div>
  );
}