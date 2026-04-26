# AI Talent Scout Agent

An end-to-end AI recruiter assistant that:

1. Parses a job description into structured hiring requirements.
2. Discovers and matches top candidates with explainable scoring.
3. Evaluates candidate interest using AI-first reasoning.
4. Ranks shortlist by `matchScore`, `interestScore`, and `finalScore`.
5. Generates personalized outreach for each candidate.

## Architecture

```text
Recruiter UI (Next.js App Router)
		|
		v
API Routes (/api/orchestrate + modular routes)
		|
		v
Agent Orchestrator
  |- JD Parser Agent
  |- Talent Search Agent
  |- Interest Agent
  |- Ranking Agent
  |- Recruiter Copilot Agent
		|
		v
Detailed Candidate Store (synthetic + optional user input)
```

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- Groq Chat Completions API (optional, with deterministic fallback)

## Key Features

- **End-to-end pipeline:** `/api/orchestrate`
- **Modular APIs:** `/api/parse-jd`, `/api/search-candidates`, `/api/evaluate-interest`, `/api/rank`
- **Detailed candidate profiles:** name, college, degree, passout year, role history, certifications, skills, summary
- **Explainability layer:** skill matches, missing skills, location and experience fit
- **Talent map:** top candidate locations in shortlist
- **Recruiter copilot:** asks ranking-related questions

## Local Setup

```bash
cd /Users/raagavigopinathan/Downloads/AI\ Powedered\ Talent\ Scout/talent-scout-agent
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

Create `.env.local`:

```bash
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=mixtral-8x7b-32768
```

If `GROQ_API_KEY` is not set, the app uses deterministic fallback logic for parsing and interest scoring.

## API Contracts

### POST `/api/orchestrate`

Request:

```json
{
  "jd": "Machine Learning Engineer with Python, NLP, LLMs. 3+ years. Bangalore/Remote.",
  "topK": 20,
  "candidates": [
	{
	  "name": "Optional custom candidate",
	  "skills": ["Python", "NLP"],
	  "experience": 4
	}
  ]
}
```

Response (trimmed):

```json
{
  "parsedJD": {
	"role": "ML Engineer",
	"skills": ["Python", "NLP", "Llm"],
	"minExperience": 3,
	"location": "Bangalore",
	"rawText": "..."
  },
  "candidates": [
	{
	  "rank": 1,
	  "name": "Rahul Sharma",
	  "matchScore": 91,
	  "interestScore": 82,
	  "finalScore": 87,
	  "outreachMessage": "Hi Rahul..."
	}
  ],
  "talentMap": [{ "location": "Bangalore", "count": 8 }],
  "trace": [{ "step": "Parsing JD", "ms": 120 }]
}
```

## Scoring Logic

- `matchScore` combines text similarity + skill overlap + experience fit + location fit.
- `interestScore` comes from Groq (if available) or heuristic fallback.
- `finalScore = 0.6 * matchScore + 0.4 * interestScore`.

## Demo Script (3-5 mins)

1. Paste JD on home page and run pipeline.
2. Show processing trace cards.
3. Walk through ranking table.
4. Open top candidate details (education, roles, certifications, explainability).
5. Ask Recruiter Copilot: "Why is top candidate ranked #1?"
6. Highlight outreach message and talent map.

## Future Work

- LinkedIn and ATS integrations
- Email automation with approval loop
- Sentiment prediction from recruiter responses
- Deeper vector search with Pinecone/pgvector
