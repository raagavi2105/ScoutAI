type PipelineStep = {
  name: string;
  completed: boolean;
};

type PipelineVisualizationProps = {
  steps: PipelineStep[];
  currentStep?: number;
};

const ICONS = ["⬡", "⧖", "◈", "⊕", "◉", "★"];

export function PipelineVisualization({ steps, currentStep = 0 }: PipelineVisualizationProps) {
  const completedCount = steps.filter((s) => s.completed).length;
  const progressPct = steps.length ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Overall progress bar */}
      {completedCount > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Pipeline progress</span>
            <span className="text-cyan-300">{progressPct}%</span>
          </div>
          <div className="score-bar-track">
            <div
              className="score-bar-fill bg-gradient-to-r from-cyan-500 to-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Steps */}
      <div className="relative space-y-2">
        {/* Vertical connector line */}
        <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gradient-to-b from-cyan-500/40 via-cyan-500/20 to-transparent" />

        {steps.map((step, index) => {
          const isActive = !step.completed && index === currentStep;
          const isDone = step.completed;

          return (
            <div key={step.name} className="flex items-center gap-3 pl-1">
              {/* Node */}
              <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-500 ${
                  isDone
                    ? "bg-cyan-500/30 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                    : isActive
                      ? "pipeline-step-active bg-cyan-400/50 text-white"
                      : "bg-slate-700/40 text-slate-500"
                }`}
              >
                {isDone ? "✓" : ICONS[index] ?? String(index + 1)}
              </div>

              {/* Label + timing */}
              <div className="flex flex-1 items-center justify-between">
                <span
                  className={`text-sm transition-all duration-300 ${
                    isDone ? "font-medium text-white" : isActive ? "font-medium text-cyan-200" : "text-slate-500"
                  }`}
                >
                  {step.name}
                </span>
                {isActive && (
                  <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] text-cyan-300 animate-pulse">
                    processing
                  </span>
                )}
                {isDone && (
                  <span className="text-[10px] text-emerald-400">done</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
