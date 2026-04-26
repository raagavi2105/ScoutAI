export type CandidateProfile = {
  id: string;
  name: string;
  education: {
    college: string;
    degree: string;
    passoutYear: number;
  };
  skills: string[];
  certifications: Array<{
    name: string;
    issuer: string;
    year: number;
  }>;
  experience: number;
  rolesWorkedAs: Array<{
    role: string;
    years: number;
    highlights: string[];
  }>;
  location: string;
  currentRole: string;
  profileSummary: string;
  resumeText: string;
};

export type CandidateInput = {
  name: string;
  education?: Partial<CandidateProfile["education"]>;
  skills?: string[];
  certifications?: CandidateProfile["certifications"];
  experience?: number;
  rolesWorkedAs?: CandidateProfile["rolesWorkedAs"];
  location?: string;
  currentRole?: string;
  profileSummary?: string;
  resumeText?: string;
};

export type ParsedJD = {
  role: string;
  skills: string[];
  minExperience: number;
  location: string;
  rawText: string;
};

export type MatchBreakdown = {
  skillMatches: string[];
  missingSkills: string[];
  experienceFit: "strong" | "partial" | "weak";
  locationFit: "strong" | "partial" | "weak";
  notes: string[];
};

export type CandidateMatch = CandidateProfile & {
  matchScore: number;
  similarity: number;
  breakdown: MatchBreakdown;
};

export type ConversationMessage = {
  role: "recruiter" | "candidate";
  message: string;
};

export type InterestEvaluation = {
  interestScore: number;
  reasoning: string;
  outreachMessage: string;
  signals: string[];
  conversation?: ConversationMessage[];
};

export type IntelligenceReport = {
  strengths: string[];
  weaknesses: string[];
  careerTrajectory: string;
  recommendation: string;
};

export type RiskScore = {
  level: "low" | "medium" | "high";
  percentage: number;
  factors: string[];
};

export type RankedCandidate = CandidateMatch & InterestEvaluation & {
  finalScore: number;
  rank: number;
  intelligenceReport?: IntelligenceReport;
  riskScore?: RiskScore;
};

export type PipelineTraceStep = {
  step: string;
  ms: number;
};

export type PipelineResult = {
  parsedJD: ParsedJD;
  candidates: RankedCandidate[];
  talentMap: Array<{ location: string; count: number }>;
  trace: PipelineTraceStep[];
  aiMode?: "llm" | "fallback";
};

export type PipelineRequest = {
  jd: string;
  topK?: number;
  candidates?: CandidateInput[];
};

export type CopilotAnswer = {
  answer: string;
  supportingSignals: string[];
};

