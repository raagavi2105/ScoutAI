# ScoutAI — Submission Write-Up
### AI-Powered Talent Scouting & Engagement Agent

---

## Our Approach

Recruiters spend 60–70% of sourcing time on profiles that will never convert. The core problem isn't finding candidates — it's predicting which ones will actually respond and be genuinely interested. We built ScoutAI to solve the full loop: from raw JD text to a ranked, explainable shortlist with simulated outreach conversations that reveal candidate intent before a single real message is sent.

The system is a **multi-agent pipeline** with six specialised agents running in sequence:

```
JD Parser → Talent Search → Interest Evaluator → Ranker → Intelligence → Risk
```

Each agent has a single responsibility, a Groq LLM call in `json_object` mode, and a deterministic heuristic fallback so the system never fails under rate limits.

The standout innovation is the **Interest Evaluation Agent**: rather than assigning a static score, it prompts the LLM to simulate a 5-turn recruiter↔candidate conversation. The dialogue tone — enthusiastic vs. hesitant — directly reflects and explains the interest score. This makes the AI's reasoning auditable in a way no number alone can achieve.

---

## Architecture

**Tech stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Groq API (llama-3.1-8b-instant) · Custom SVG charts · Vercel

**Two scoring dimensions:**

| Score | Formula | Range |
|---|---|---|
| Match Score | `cosine_sim×50 + skill_ratio×35 + exp_fit + loc_fit` | 0–100 |
| Interest Score | `base(20 + align×50) + exp_bonus + loc_bonus − mismatch_penalty` | 0–100 |
| **Final Score** | **`0.6 × Match + 0.4 × Interest`** | **0–100** |

Interest score is anchored to skill alignment — a 30% skill match cannot produce a 90 interest score. A role-mismatch penalty (−22) prevents a backend engineer from scoring high on a marketing role.

**Rate-limit resilience:** 4 separate Groq API keys (PARSER / COPILOT / CHATBOT / default) split the 6000 TPM limit across agents. Every LLM call has a heuristic fallback — the pipeline produces results even with zero API access.

---

## How We Address Each Judging Criterion

### 1. Does it actually work end-to-end? — 20%

Yes. Paste any JD → the full pipeline runs in 4–8 seconds → ranked shortlist appears with scores, conversations, and intelligence reports. All 6 agents execute sequentially. The Recruiter Copilot answers follow-up questions. Candidates can be added to the pool by pasting resume text. The Insights page shows real-time analytics. Everything is connected.

### 2. Quality of the core agent — 25%

The Interest Evaluation Agent is the core innovation. It:
- Generates a 5-turn recruiter↔candidate conversation per candidate
- Scores interest 0–100 correlated to actual skill overlap (not arbitrary)
- Detects career-path mismatches (tech vs. non-tech) and penalises accordingly
- Produces a personalized outreach message the recruiter can use directly
- Falls back to a heuristic with realistic role-specific dialogue if the LLM is unavailable

The JD Parser handles ranges ("1–4 years"), synonyms, and complex multi-page JDs like Deccan AI's real openings.

### 3. Quality of the output it produces — 20%

Each ranked candidate includes:
- Match Score breakdown (which skills matched, which are missing)
- Interest Score with reasoning
- A 5-turn simulated outreach conversation
- Intelligence report (strengths, weaknesses, career trajectory, recommendation)
- Risk level (low/medium/high) with contributing factors
- Radar chart across 5 dimensions (Match, Interest, Skills, Experience, Location)
- Personalized outreach message ready to send

The output is recruiter-actionable immediately — no further interpretation needed.

### 4. Technical implementation — 15%

- Strict TypeScript end-to-end with no `any` leakage across agent boundaries
- All agents have typed inputs/outputs (`ParsedJD`, `CandidateMatch`, `InterestEvaluation`, `RankedCandidate`)
- Parallel evaluation: 20 candidates evaluated simultaneously via `Promise.all`
- Synonym expansion (15 clusters) for skill matching — "PostgreSQL" matches "Postgres"
- `PipelineContext` (React Context) shares results from the scout page to the global Aria chatbot
- `global._uploadedCandidates` singleton allows uploaded CVs to appear in searches across API routes
- PDF/text resume parsing via Groq LLM with explicit instructions to reject "John Doe" defaults

### 5. Innovation & creativity — 10%

1. **Simulated conversation as interest signal** — no other submission will have this
2. **Recruiter Copilot** — multi-turn Q&A on the pipeline result, 9 categorised chips, typewriter animation, smart heuristic fallback covering 8 question types
3. **Conversation tab on every candidate** — even browsing the pool shows a realistic outreach conversation
4. **Role-mismatch detection** — interest scoring understands career path alignment, not just skill overlap
5. **Aria chatbot** with full candidate context injection on every message

### 6. UX — is it usable? — 5%

- Single-screen scout workspace: paste JD → results appear below without navigation
- Animated score bars, gold/silver/bronze rank badges, risk chips — all readable at a glance
- 5-tab candidate card (Overview / Skills / Conversation / Intelligence / Analytics)
- Recruiter Copilot with categorised quick-chips for common questions
- Insights page with skill cloud, role distribution, location map
- "ScoutAI" navbar, Aria robot chatbot always accessible
- Dark futuristic UI consistent throughout

### 7. Clean, documented code — 5%

- Every agent in its own file with a single exported function
- `src/types/index.ts` defines all shared types
- `src/lib/` contains utilities (NLP, risk, orchestrator, Groq client, pipeline context)
- `src/agents/` contains all 6 agents with clear separation of concerns
- `docs/ARCHITECTURE.md` — Mermaid diagrams for system flow, scoring model, request lifecycle
- `docs/TECHNICAL_OVERVIEW.md` — A-Z documentation of every component, algorithm, and design decision
- Heuristic fallbacks documented inline with scoring formula comments

---

## Trade-offs We Made

| Decision | Trade-off |
|---|---|
| In-memory candidate store | Simple, zero-infra, but resets on restart. Production needs a DB. |
| Synthetic candidate profiles | Privacy-safe and demo-ready, but not real people. |
| Groq (fast, free) over OpenAI | 6000 TPM limit requires key splitting and fallbacks. |
| TF-IDF over embeddings | <5ms for 110 candidates, but wouldn't scale to 10,000+. |
| Single Next.js deployment | No separate vector DB or worker queue — all serverless. |

---

## What We Would Do With More Time

- LinkedIn/ATS integration for real candidate data
- Streaming LLM responses for real-time copilot answers
- True vector embeddings (Pinecone) for semantic search at scale
- Candidate email automation triggered by shortlist approval
- Multi-JD pipeline: compare candidates across several open roles simultaneously
