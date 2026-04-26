# ScoutAI — Technical Overview
### AI-Powered Talent Scouting & Engagement Agent

---

## Problem Statement

Recruiters waste 60–70% of their sourcing time on manual profile review and cold outreach that yields no signal. They have no way to predict whether a candidate is genuinely interested before reaching out. This system replaces that loop with an AI agent that takes a Job Description as input, discovers matching candidates, simulates the outreach conversation to assess interest, and produces a ranked shortlist scored on two dimensions: **Match Score** and **Interest Score**.

---

## Solution Architecture

The system is a multi-agent pipeline built entirely in TypeScript on Next.js, using the Groq API (llama-3.1-8b-instant) for all LLM calls with deterministic heuristic fallbacks so the app never breaks on rate limits.

```
Recruiter → JD Input → Agent Orchestrator → Ranked Shortlist
                              │
              ┌───────────────┼───────────────┐
         JD Parser      Talent Search    Interest Agent
              │               │                │
         Groq LLM      Cosine Similarity   Groq LLM +
         + heuristic    + Synonym Map      Conversation
              │               │                │
              └───────────────┴────────────────┘
                              │
                         Ranking Agent
                              │
                    Intelligence + Risk
                              │
                    Scout Dashboard (Next.js)
```

---

## Tech Stack

| Category | Technology | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) | Server + client in one codebase, API routes as serverless functions |
| Language | TypeScript 5 (strict) | End-to-end type safety across agents, API contracts, and UI |
| UI | React 19 + Tailwind CSS v4 | Latest concurrent rendering; CSS-first design system |
| LLM | Groq API — llama-3.1-8b-instant | Fastest inference available (~250 tok/s); free tier sufficient for demo |
| Charts | Custom SVG (no chart library) | Zero bundle cost; RadarChart, DonutChart, RingGauge, HistogramChart |
| State | React Context (PipelineContext) | Shares pipeline result from scout page → global Aria chatbot |
| Storage | Module-level global (in-memory) | Simple, zero-infra; uploaded candidates persist for server lifetime |
| Deployment | Vercel | Zero-config Next.js hosting; env vars via dashboard |

---

## The 6 Agents

### ① JD Parser Agent
**File:** `src/agents/jd-parser.ts`  
**Input:** Raw JD text string  
**Output:** `ParsedJD { role, skills[], minExperience, location, rawText }`

Calls Groq in `json_object` mode with a system prompt instructing extraction of structured fields. Falls back to a heuristic parser if the LLM fails or returns incomplete data:
- Role: regex on first non-blank line, keyword matching for 8 known roles
- Skills: filter a 45-skill `SKILL_HINTS` list against normalised JD text
- Experience: regex handles ranges (`"1-4 years"` → 1) and simple (`"3+ years"` → 3)
- Location: city name extraction from a known-cities list

Uses `GROQ_API_KEY_PARSER` for rate-limit separation.

---

### ② Talent Search Agent
**File:** `src/agents/talent-search.ts`  
**Input:** `ParsedJD`, candidate pool (110+ profiles), topK  
**Output:** `CandidateMatch[]` sorted by matchScore descending

**Match Score formula:**
```
matchScore = (cosine_similarity × 50)
           + (skill_overlap_ratio × 35)
           + (experience_fit_bonus)    // strong=10, partial=6, weak=2
           + (location_fit_bonus)      // strong=5, partial=3, weak=1
```

**Cosine-like similarity** (`src/lib/nlp.ts`): TF-IDF term frequency vectors over tokenised JD text and candidate resume text. Dot product / (|A| × |B|). No stopword removal — fast, sufficient for resume text.

**Skill matching** uses 15 synonym clusters: `"postgres"↔"postgresql"`, `"llms"↔"large language models"`, `"kubernetes"↔"k8s"`, etc. Each JD skill is canonicalised before comparison. This is why "PostgreSQL" in a resume matches "Postgres" in a JD.

**Experience fit**: `strong` if candidate years ≥ JD min, `partial` if 1 year short, `weak` otherwise.  
**Location fit**: `strong` for exact city match, `partial` for remote/any, `weak` otherwise.

---

### ③ Interest Evaluation Agent
**File:** `src/agents/interest-agent.ts`  
**Input:** `CandidateMatch`, `ParsedJD`  
**Output:** `InterestEvaluation { interestScore, reasoning, outreachMessage, signals, conversation }`

This is the core innovation. Instead of a static interest score, we:
1. Prompt Groq to role-play an AI recruiter evaluating the candidate's career motivation
2. Generate a **5-turn recruiter↔candidate conversation** simulating the actual outreach
3. The conversation quality and candidate response directly justify the interest score

**Interest Score formula:**
```
base       = 20 + (skill_alignment × 50)   // 0% skills → 20, 100% → 70
exp_bonus  = strong:+15, partial:+7, weak:+0
loc_bonus  = strong:+10, partial:+4, weak:+0
mismatch   = -22 if tech↔non-tech career path detected
interestScore = clamp(base + exp_bonus + loc_bonus - mismatch, 0, 100)
```

**Skill-score correlation** is enforced in both the heuristic and LLM prompt: a candidate with <25% skill overlap CANNOT score above 45, regardless of how "enthusiastic" the LLM makes them sound. This prevents interest scores from inflating final scores for poor matches.

**Role-mismatch detection**: Checks if the candidate's current role family (tech/non-tech) conflicts with the JD role family. A backend engineer applying for a marketing role gets a -22 penalty.

Uses `GROQ_API_KEY_COPILOT` for rate-limit separation.

---

### ④ Ranking Agent
**File:** `src/agents/ranker.ts`  
**Input:** `CandidateMatch[]`, `InterestEvaluation[]`  
**Output:** `RankedCandidate[]` sorted by finalScore

```
finalScore = clamp(matchScore × 0.6 + interestScore × 0.4, 0, 100)
```

The 60/40 weighting reflects that objective skill fit (match) should outweigh predicted motivation (interest), but motivation matters more than most ATS systems account for.

---

### ⑤ Intelligence Agent
**File:** `src/agents/intelligence.ts`  
**Input:** `CandidateMatch`, `ParsedJD`  
**Output:** `IntelligenceReport { strengths, weaknesses, careerTrajectory, recommendation }`

Calls Groq with candidate profile + JD to generate a short human-readable assessment. Falls back to a heuristic that derives strengths from skill matches, weaknesses from missing skills, and trajectory from experience level.

---

### ⑥ Recruiter Copilot
**File:** `src/agents/copilot.ts`  
**Input:** Natural language question + `PipelineResult`  
**Output:** `CopilotAnswer { answer, supportingSignals }`

Passes a **slim payload** (top 8 candidates, 12 essential fields) to Groq rather than the full 20-candidate JSON. This avoids the 6000 TPM rate limit that caused the original "always returns #1" bug.

Has a comprehensive `heuristicAnswer()` that covers 8 question patterns using real pipeline data — so it always gives a useful answer even without the LLM.

---

## Risk Score

**File:** `src/lib/risk.ts`  
Additive point model:

| Factor | Points |
|---|---|
| Low interest (< 50) | +30 |
| Weak experience fit | +25 |
| Location mismatch | +15 |
| Skill gap (>2 skills) | +20 |
| Low match score (< 60) | +10 |
| Max possible | 100 |

- 0–34: **low** risk
- 35–60: **medium** risk  
- 61+: **high** risk

---

## Candidate Pool

**File:** `src/lib/candidate-store.ts`

110+ synthetic profiles generated deterministically (no randomness — same index always produces same candidate). Each profile maps to one of 18 role archetypes derived from real Deccan AI JDs:

- AI Backend Engineer, ML Researcher, Automation Tester, ML Engineer Robotics
- Founding Engineer ML, ML Demand Generation
- Product Designer, Technical Content Manager, Program Manager
- Technical Trainer, RevOps Specialist
- AI Marketer / DevRel, BizOps Lead, Marketing Manager, Founder's Office

Each archetype has 3–5 skill variants with 10–14 skills per profile including soft skills (Communication, Stakeholder Management, Storytelling, etc.). Role-aligned work history with specific achievement highlights pulled from real Deccan AI JD responsibilities.

**Uploaded candidates** are stored in `global._uploadedCandidates` (Node.js module singleton) so they persist across all API route calls for the server lifetime.

---

## API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/orchestrate` | POST | Run full pipeline: parse → search → interest → rank → intelligence |
| `/api/copilot` | POST | Answer recruiter question about pipeline result |
| `/api/chatbot` | POST | Aria multi-turn chat with candidate context injection |
| `/api/upload-candidate` | POST | Parse resume text via Groq, add to pool |
| `/api/candidates` | GET | Return all candidates (pool + uploaded) for candidates page |
| `/api/parse-jd` | POST | Standalone JD parsing |
| `/api/evaluate-interest` | POST | Standalone interest evaluation |
| `/api/rank` | POST | Standalone ranking |

---

## Key Design Decisions & Trade-offs

**No vector database**: Cosine similarity over TF-IDF token frequencies is computed in-memory per request. For 110 candidates this takes <5ms. At 10,000+ candidates this wouldn't scale — a proper vector store (Pinecone, Weaviate) with pre-computed embeddings would be needed.

**In-memory candidate store**: `global._uploadedCandidates` resets on server restart. For production, this should be a database. For the hackathon demo, it works for the session duration.

**Groq over OpenAI**: ~5–10× faster inference at same quality for structured JSON extraction tasks. The 6000 TPM free tier rate limit is the main constraint — mitigated by splitting across 4 named API keys (PARSER / COPILOT / CHATBOT / default).

**Heuristic fallbacks everywhere**: Every LLM call has a deterministic fallback. The app degrades gracefully: pipeline still runs and produces results when Groq is rate-limited, just with less nuanced reasoning.

**Synthetic candidates**: Real candidate data raises privacy and GDPR concerns. Deterministic synthetic profiles are sufficient to demonstrate the matching algorithm and produce demo-ready output.

**Interest score = f(match)**: Early versions returned 85+ interest for everyone. Fixed by anchoring the base to skill alignment (`base = 20 + skillAlign × 50`) and adding the role-mismatch penalty. A 30% skill match can now correctly produce a 42 interest score.

---

## UI Components

| Component | Description |
|---|---|
| `RankingTable` | Animated score bars (CSS scaleX animation), gold/silver/bronze rank badges, staggered row entry, CSV export |
| `CandidateCard` | 5-tab layout: Overview · Skills · Conversation · Intelligence · Analytics |
| `RadarChart` | Custom SVG pentagon with animated polygon fill, 5 dimensions |
| `RingGauge` | Circular progress arc, CSS stroke-dasharray animation |
| `DonutChart` | Multi-segment ring with per-segment glow |
| `HistogramChart` | Staggered animated bars |
| `AIChatPopup` (Aria) | Reads from `PipelineContext`; builds structured candidate summary on every message; rate-limit fallback heuristic |
| `PipelineVisualization` | Connected step nodes with progress bar |
| `InsightsPage` | Skill cloud, donut, histogram, role/location bars — all custom SVG |

---

## Data Flow Summary

1. Recruiter pastes JD → `runPipeline()` called
2. `parseJD()` → structured `ParsedJD` (Groq or heuristic)
3. `searchCandidates()` → top 20 by matchScore (pure TypeScript, <5ms)
4. `evaluateInterest()` × 20 in **parallel** (Groq, ~3–5s total)
5. `rankCandidates()` → sorted by finalScore (<1ms)
6. `generateIntelligenceReport()` × 20 + `calculateRiskScore()` × 20 in parallel
7. `PipelineResult` returned to UI → `setPipelineResult()` updates `PipelineContext`
8. All downstream components (Aria, Copilot, RankingTable) read from context

Total end-to-end: typically 4–8 seconds depending on Groq response time.

---

## Innovation Highlights

1. **AI-simulated conversation as interest signal** — Not just a score; a 5-turn dialogue that makes the interest assessment explainable and auditable.

2. **Role-mismatch penalty** — Detects tech/non-tech career misalignment. A backend engineer cannot score 85+ interest for a marketing role.

3. **Split API keys** — 4 separate Groq keys for parser, copilot, chatbot, default — distributes the 6000 TPM limit across agents.

4. **Copilot heuristic fallback** — 8 question patterns (risk, comparison, skill gaps, outreach, etc.) answered from structured pipeline data without LLM — never breaks under rate limits.

5. **Full conversation on pool candidates** — Even without running a pipeline, every candidate has a simulated recruiter outreach conversation visible in the Candidates tab.
