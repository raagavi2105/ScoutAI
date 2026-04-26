import type { IntelligenceReport } from "@/types";

type IntelligenceReportCardProps = {
  report: IntelligenceReport;
};

export function IntelligenceReportCard({ report }: IntelligenceReportCardProps) {
  return (
    <div className="space-y-4">
      <div>
        <h4 className="mb-2 font-semibold text-white">Strengths</h4>
        <ul className="space-y-1 text-sm text-slate-200">
          {report.strengths.map((strength) => (
            <li key={strength} className="flex gap-2">
              <span className="text-cyan-300">•</span>
              {strength}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="mb-2 font-semibold text-white">Weaknesses</h4>
        <ul className="space-y-1 text-sm text-slate-300">
          {report.weaknesses.map((weakness) => (
            <li key={weakness} className="flex gap-2">
              <span className="text-yellow-400">•</span>
              {weakness}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="mb-1 font-semibold text-white">Career Direction</h4>
        <p className="text-sm text-slate-300">{report.careerTrajectory}</p>
      </div>

      <div className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 p-3">
        <p className="text-sm text-cyan-100">
          <strong>Recommendation:</strong> {report.recommendation}
        </p>
      </div>
    </div>
  );
}

