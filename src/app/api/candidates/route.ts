import { loadCandidates, getUploadedCandidates } from "@/lib/candidate-store";

export async function GET(): Promise<Response> {
  const all = [...loadCandidates(), ...getUploadedCandidates()];

  const slim = all.map((c) => ({
    id: c.id,
    name: c.name,
    currentRole: c.currentRole,
    location: c.location,
    experience: c.experience,
    skills: c.skills,
    education: c.education,
    isUploaded: c.id.startsWith("upload-"),
  }));

  return Response.json(slim);
}
