# ScoutAI — AI-Powered Talent Scouting & Engagement Agent

**Live Demo:** [scout-ai-black.vercel.app](https://scout-ai-black.vercel.app/)

ScoutAI automates the full recruiting loop. A recruiter pastes a Job Description and the system discovers matching candidates, evaluates their genuine interest through a simulated outreach conversation, and delivers a ranked shortlist — scored on two dimensions: **Match Score** and **Interest Score** — ready to act on immediately.

No manual profile review. No cold outreach guesswork. Every result is explainable.

---

## Architecture

![ScoutAI Architecture](docs/archi.png)

The system runs a 6-agent sequential pipeline. Each agent has a single responsibility, a Groq LLM call in `json_object` mode, and a deterministic heuristic fallback so the app never breaks under rate limits.

| Agent | Role |
|---|---|
| JD Parser | Extracts role, skills, experience, location from raw JD text |
| Talent Search | Cosine TF-IDF similarity + 15-cluster skill synonym matching |
| Interest Evaluation | Scores candidate interest 0–100 + generates 5-turn outreach conversation |
| Ranking | Final = 0.6 × Match + 0.4 × Interest |
| Intelligence | Strengths, weaknesses, career trajectory, recommendation |
| Risk Scorer | Additive penalty model → low / medium / high |

---

## Additional Features Beyond the Core Requirements

The problem statement asked for JD parsing, candidate matching, interest scoring, and a ranked output. ScoutAI delivers all of that — and adds a layer of features built to make the output genuinely useful for a recruiter, not just technically complete.

**Candidate Skill Analytics**
Every candidate has a dedicated Analytics tab with a 5-axis radar chart (Match, Interest, Skill Coverage, Experience Fit, Location Fit) and animated ring gauges.

**Risk Scoring with Tags**
Each candidate is assigned a risk level — low, medium, or high — computed from an additive penalty model across five factors: interest signal, experience fit, location mismatch, skill gap, and overall match quality. 

**Recruiter Copilot**
A natural language Q&A panel embedded in the Scout workspace. Ask "Why is the top candidate ranked #1?", "Who has the lowest hiring risk?", or "Draft outreach for Rahul Sharma" and get evidence-based answers using real pipeline data. 

**Aria — AI Chatbot**
A floating AI assistant (Aria) available on every page. Unlike the Recruiter Copilot which is tied to the Scout page, Aria is context-aware globally — it reads the full pipeline result and candidate summaries, and retains that context.

**Upload Candidate**
Recruiters can add candidates to the talent pool by pasting resume text. Groq LLM extracts the full profile — name, role, skills, experience, education, location — and the candidate appears immediately in all future pipeline searches.

---

## Run Locally

**Prerequisites:** Node.js 20, a Groq API key (free at [console.groq.com](https://console.groq.com))

```bash
git clone https://github.com/raagavi2105/ScoutAI.git
cd ScoutAI/talent-scout-agent
npm install
```

Create `.env.local`:

```bash
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant

# Optional: separate keys per agent to split rate limits
GROQ_API_KEY_PARSER=
GROQ_API_KEY_COPILOT=
GROQ_API_KEY_CHATBOT=
```

```bash
# Standard (if Node is in PATH)
npm run dev

# macOS with nvm (if node not in system PATH)
export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH"
node node_modules/.bin/next dev --webpack --port 3000
```

Open [http://localhost:3000](http://localhost:3000)

> The app works without a Groq key — all agents fall back to deterministic heuristics.


## Application Screenshots

**Home Page**

![Home Page](docs/screenshots/home-[age.png)

**Job Description Parsing**

![JD Parsing](docs/screenshots/jd.png)

**Ranked Shortlist**

![Ranked Shortlist](docs/screenshots/ranks-shortlist.png)

**Skills & Analytics**

![Skills Analytics](docs/screenshots/skills%20analytics.png)

**Candidates Pool**

![Candidates](docs/screenshots/candidates.png)

**Chatbot — Aria**

![Chatbot](docs/screenshots/chatbot.png)

**Insights Dashboard**

![Insights](docs/screenshots/insights.png)

**API Key Dashboard**

![API Key 1](docs/screenshots/api%20key-1.png)

![API Key 2](docs/screenshots/api%20key%202.png)

---

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 — strict, end-to-end |
| Styling | Tailwind CSS v4 |
| LLM | Groq API — `llama-3.1-8b-instant` |
| Charts | Custom SVG — RadarChart, DonutChart, RingGauge, Histogram |
| State | React Context (PipelineContext) |
| Resume Parsing | Groq LLM (paste text → structured profile) |
| Deployment | Vercel |

---

## Scoring Model

```
Match Score  = cosine_similarity × 50
             + skill_overlap_ratio × 35
             + experience_fit_bonus     (strong=10, partial=6, weak=2)
             + location_fit_bonus       (strong=5, partial=3, weak=1)

Interest Score = 20 + skill_alignment × 50
               + experience_bonus
               + location_bonus
               − role_mismatch_penalty  (−22 if tech↔non-tech career switch)

Final Score  = 0.6 × Match + 0.4 × Interest
```

---

## What Makes This Different

Beyond the core requirements (JD parsing, candidate matching, interest scoring, ranked output), ScoutAI introduces several innovations:

**AI-simulated recruiter-candidate conversation**
Every candidate gets a 5-turn dialogue generated by the LLM — the recruiter's outreach, the candidate's response, a follow-up, and a close. The tone reflects the actual interest level: an excited candidate sounds excited, a hesitant one says so. This makes the interest score auditable, not a black box.

**Interest score anchored to skill alignment**
Most systems return high interest for everyone. ScoutAI enforces score bands by skill overlap: less than 25% overlap cannot produce a score above 45. A backend engineer applying for a marketing role receives a −22 career-mismatch penalty. The score means something.

**Recruiter Copilot with smart fallback**
Ask "Who has the lowest hiring risk?" or "Compare top 2" in natural language. The copilot answers using real candidate names and exact pipeline numbers. Eight question patterns are handled by a heuristic — so it works even when the LLM rate-limits.

**Conversation tab on every candidate**
Even when browsing the candidate pool without running a pipeline, every profile shows a simulated outreach conversation based on their role and skills.

**Split API key architecture**
Four separate Groq API keys — PARSER / COPILOT / CHATBOT / default — distribute the rate limit across agents. The interest evaluation step (20 parallel LLM calls per run) gets its own key so it never starves the copilot.

**5-tab candidate intelligence card**
Overview, Skills gap analysis, Conversation, Intelligence report, Analytics (radar chart + ring gauges) — all from one pipeline run.

**Insights dashboard**
Skill cloud, experience histogram, role distribution, location bars, skill category donut — all custom SVG, zero chart library dependencies.

---

## API Routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/orchestrate` | Full pipeline — main entry point |
| POST | `/api/copilot` | Recruiter Q&A on pipeline result |
| POST | `/api/chatbot` | Aria multi-turn chat |
| POST | `/api/upload-candidate` | Parse resume text, add to pool |
| GET | `/api/candidates` | All candidates including uploads |
| POST | `/api/parse-jd` | Standalone JD parsing |
| POST | `/api/evaluate-interest` | Standalone interest evaluation |
| POST | `/api/rank` | Standalone ranking |

---

## Project Structure

```
talent-scout-agent/
├── src/
│   ├── agents/          # 6 AI agents (jd-parser, talent-search, interest-agent, ranker, intelligence, copilot)
│   ├── app/             # Next.js pages + API routes
│   ├── components/      # UI components (CandidateCard, RankingTable, Charts, etc.)
│   ├── lib/             # Utilities (groq client, nlp, orchestrator, candidate store)
│   └── types/           # Shared TypeScript interfaces
└── docs/
    ├── archi.png              # Architecture diagram
    ├── ARCHITECTURE.md        # Mermaid diagrams
    ├── TECHNICAL_OVERVIEW.md  # Full A-Z technical reference
    ├── SUBMISSION_WRITEUP.md  # One-page submission write-up
    └── PROJECT_COMPLETE.txt   # Complete project reference document
```

---

## Future Work

- LinkedIn and ATS integration for real candidate data
- Streaming LLM responses for real-time copilot answers
- Vector embeddings (Pinecone) for semantic search at scale
- Candidate email automation triggered by shortlist approval
- Multi-JD comparison — rank candidates across several open roles simultaneously
