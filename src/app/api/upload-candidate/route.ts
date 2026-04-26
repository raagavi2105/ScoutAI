import { addUploadedCandidate } from "@/lib/candidate-store";
import { callGroqJson } from "@/lib/groq";
import type { CandidateInput } from "@/types";

// ── PDF text extraction ────────────────────────────────────────────────────
async function extractPdfText(buffer: Buffer): Promise<string> {
  // Primary: pdf-parse (excluded from webpack via serverExternalPackages)
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require("pdf-parse");
    const data = await pdfParse(buffer);
    const text = (data.text ?? "").trim();
    if (text.length > 100) return text;
  } catch {
    // fall through to binary extraction
  }

  // Fallback: pull text strings from raw PDF binary (works for most text-PDFs)
  const raw = buffer.toString("latin1");
  const chunks: string[] = [];

  // Extract from BT...ET blocks
  const btEt = raw.match(/BT[\s\S]{0,5000}?ET/g) ?? [];
  for (const block of btEt) {
    const strings = block.match(/\(([^)]{1,300})\)/g) ?? [];
    const piece = strings.map((s) => decodeURIComponent(encodeURIComponent(s.slice(1, -1)).replace(/%[0-9A-F]{2}/g, " "))).join(" ");
    if (piece.trim().length > 3) chunks.push(piece.trim());
  }

  // Also extract hex strings
  const hexStrings = raw.match(/<([0-9a-fA-F]{4,})>/g) ?? [];
  for (const h of hexStrings.slice(0, 100)) {
    const bytes = h.slice(1, -1);
    let str = "";
    for (let i = 0; i < bytes.length; i += 2) {
      const code = parseInt(bytes.slice(i, i + 2), 16);
      if (code >= 32 && code < 127) str += String.fromCharCode(code);
    }
    if (str.length > 3) chunks.push(str);
  }

  // Plain ASCII runs
  const ascii = raw.match(/[a-zA-Z][a-zA-Z0-9 .,'@:/\-+()]{10,}/g) ?? [];
  chunks.push(...ascii.slice(0, 200));

  return chunks
    .join(" ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// ── Image OCR with tesseract.js ────────────────────────────────────────────
async function extractImageText(buffer: Buffer): Promise<string> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Tesseract = require("tesseract.js");
    const { data } = await Tesseract.recognize(buffer, "eng", { logger: () => {} });
    return (data.text ?? "").trim();
  } catch {
    return "";
  }
}

// ── Extract endpoint (/api/upload-candidate?action=extract) ───────────────
// Returns extracted text without running AI parse (for the preview step)
async function handleExtract(request: Request): Promise<Response> {
  const form = await request.formData();
  const file = form.get("file") as File | null;

  if (!file) return Response.json({ error: "No file provided" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();
  let text = "";

  if (name.endsWith(".pdf")) {
    text = await extractPdfText(buffer);
  } else if (name.endsWith(".txt")) {
    text = buffer.toString("utf-8");
  } else if (name.match(/\.(jpe?g|png|webp|bmp|tiff?)$/)) {
    text = await extractImageText(buffer);
  } else {
    text = buffer.toString("utf-8");
  }

  const cleaned = text
    .replace(/\f/g, "\n")
    .replace(/\r\n/g, "\n")
    .replace(/[^\x20-\x7E\n\r\t]/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!cleaned || cleaned.length < 40) {
    return Response.json({ error: "Could not extract readable text. Please paste the resume text manually." }, { status: 400 });
  }

  return Response.json({ text: cleaned, length: cleaned.length });
}

// ── Parse endpoint (POST with text) ───────────────────────────────────────
async function handleParse(resumeText: string): Promise<Response> {
  if (!resumeText || resumeText.length < 50) {
    return Response.json({ error: "Resume text is too short to parse." }, { status: 400 });
  }

  const parsed = await callGroqJson<Partial<CandidateInput> & { name?: string }>([
    {
      role: "system",
      content: `Extract a real candidate profile from this resume text. Return strict JSON:
{
  "name": string (MUST be the person's real full name from the resume — do NOT use "John Doe"),
  "currentRole": string (their most recent job title),
  "experience": number (total years as integer),
  "location": string (city only),
  "skills": string[] (technical and soft skills, max 15),
  "profileSummary": string (2 sentences about them),
  "education": { "college": string, "degree": string, "passoutYear": number },
  "resumeText": string (copy first 400 chars of input here verbatim)
}
If you cannot find the name, return null for name.
Never invent or guess information not present in the text.`,
    },
    { role: "user", content: resumeText.slice(0, 4000) },
  ], "parser");

  if (!parsed?.name || parsed.name.toLowerCase().includes("john") || parsed.name.toLowerCase().includes("doe") || parsed.name.length < 3) {
    return Response.json({
      error: "Could not identify the candidate's name from the extracted text. Please verify the text preview is correct and try again, or paste the resume text manually.",
    }, { status: 422 });
  }

  const input: CandidateInput = {
    name: parsed.name,
    currentRole: parsed.currentRole ?? "Software Engineer",
    experience: typeof parsed.experience === "number" ? Math.max(0, Math.round(parsed.experience)) : 2,
    location: parsed.location ?? "Hyderabad",
    skills: Array.isArray(parsed.skills) ? parsed.skills.slice(0, 15) : [],
    profileSummary: parsed.profileSummary,
    resumeText: parsed.resumeText ?? resumeText.slice(0, 400),
    education: parsed.education,
  };

  const profile = addUploadedCandidate(input);

  return Response.json({
    success: true,
    candidate: {
      id: profile.id,
      name: profile.name,
      currentRole: profile.currentRole,
      skills: profile.skills,
      experience: profile.experience,
      location: profile.location,
    },
    message: `${profile.name} added to talent pool.`,
  });
}

// ── Main handler ───────────────────────────────────────────────────────────
export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const action = url.searchParams.get("action");

  if (action === "extract") return handleExtract(request);

  // Parse action — accept either JSON { text } or multipart { text }
  let resumeText = "";
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    resumeText = (form.get("text") as string | null)?.trim() ?? "";
  } else {
    const body = (await request.json()) as { text?: string };
    resumeText = body.text?.trim() ?? "";
  }

  return handleParse(resumeText);
}
