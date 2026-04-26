# ScoutAI — Architecture

## System Flow

```mermaid
flowchart TD
    A["Recruiter pastes Job Description"] --> B["JD Parser Agent\nextract role · skills · experience · location"]
    B --> C["Talent Search Agent\nCosine similarity + skill matching → top 20"]
    C --> D["Interest Evaluation Agent\nScore 0–100 + 5-turn conversation per candidate"]
    D --> E["Ranking Agent\nFinal = 0.6 × Match + 0.4 × Interest"]
    E --> F["Intelligence Agent\nStrengths · weaknesses · risk score"]
    F --> G["Scout Dashboard\nRanked shortlist · Conversation tab · Analytics"]

    H["Groq LLM\nllama-3.1-8b-instant"] -.->|json_object| B
    H -.->|json_object| D
    H -.->|json_object| F

    I["Candidate Pool\n110+ profiles · Uploaded CVs"] --> C
```

## Scoring Model

```mermaid
flowchart LR
    m1["Cosine similarity × 50"] --> MS
    m2["Skill overlap × 35"] --> MS
    m3["Experience fit × 10"] --> MS
    m4["Location fit × 5"] --> MS
    MS["Match Score"] -->|× 0.6| FS

    i1["Skill alignment base 20–70"] --> IS
    i2["Exp / location bonus"] --> IS
    i3["Role mismatch −22"] --> IS
    IS["Interest Score"] -->|× 0.4| FS

    FS["Final Score 0–100"]
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 · React 19 · Tailwind CSS v4 |
| AI / LLM | Groq API · llama-3.1-8b-instant |
| Language | TypeScript (full-stack) |
| Charts | Custom SVG — RadarChart · DonutChart · RingGauge |
| State | React Context (PipelineContext) |
| Deployment | Vercel |
