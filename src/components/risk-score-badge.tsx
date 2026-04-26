import type { RiskScore } from "@/types";

type RiskScoreBadgeProps = {
  riskScore: RiskScore;
};

export function RiskScoreBadge({ riskScore }: RiskScoreBadgeProps) {
  const bgColor =
    riskScore.level === "low"
      ? "bg-green-500/20 border-green-400/30"
      : riskScore.level === "medium"
        ? "bg-yellow-500/20 border-yellow-400/30"
        : "bg-red-500/20 border-red-400/30";

  const textColor =
    riskScore.level === "low"
      ? "text-green-200"
      : riskScore.level === "medium"
        ? "text-yellow-200"
        : "text-red-200";

  const labelColor =
    riskScore.level === "low"
      ? "text-green-300"
      : riskScore.level === "medium"
        ? "text-yellow-300"
        : "text-red-300";

  return (
    <div className={`rounded-lg border p-3 ${bgColor}`}>
      <div className="flex items-center justify-between">
        <span className={`text-sm font-semibold uppercase ${labelColor}`}>
          {riskScore.level} Risk
        </span>
        <span className={`text-lg font-bold ${textColor}`}>{riskScore.percentage}%</span>
      </div>
      {riskScore.factors.length > 0 && (
        <ul className={`mt-2 space-y-1 text-xs ${textColor}`}>
          {riskScore.factors.map((factor) => (
            <li key={factor} className="flex gap-2">
              <span>•</span>
              {factor}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

