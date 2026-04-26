import Link from "next/link";
import { notFound } from "next/navigation";
import { CandidateCard } from "@/components/candidate-card";
import { getCandidateById } from "@/lib/candidate-intelligence";

type CandidateDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CandidateDetailPage({ params }: CandidateDetailPageProps) {
  const { id } = await params;
  const candidate = getCandidateById(id);

  if (!candidate) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-24 sm:px-8 sm:pt-28">
      {/* Breadcrumb */}
      <div className="mb-5 flex items-center gap-2 text-sm text-slate-400">
        <Link href="/candidates" className="transition hover:text-cyan-200">Candidate Pool</Link>
        <span>/</span>
        <span className="text-slate-200">{candidate.name}</span>
      </div>

      {/* JD notice */}
      <div className="mb-5 flex items-start gap-2 rounded-xl border border-cyan-300/20 bg-cyan-500/8 px-4 py-3">
        <span className="mt-0.5 text-sm text-cyan-400">ℹ</span>
        <p className="text-xs leading-relaxed text-cyan-200">
          Scores shown here are estimated from the general talent pool (not JD-specific).{" "}
          <Link href="/scout" className="underline underline-offset-2 hover:text-white">
            Run a talent search
          </Link>{" "}
          to see accurate Match Score, Interest Score, and Risk against your Job Description.
        </p>
      </div>

      <CandidateCard candidate={candidate} />
    </main>
  );
}
