type TalentMapProps = {
  locations: Array<{ location: string; count: number }>;
};

export function TalentMapChart({ locations }: TalentMapProps) {
  if (!locations.length) {
    return <p className="rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm text-slate-300">No location data available yet.</p>;
  }

  const maxCount = Math.max(...locations.map((l) => l.count), 1);

  return (
    <div className="space-y-3">
      {locations.slice(0, 5).map((item) => {
        const barWidth = Math.max((item.count / maxCount) * 100, 8);
        return (
          <div key={item.location} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-200">{item.location}</span>
              <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 text-xs font-medium text-cyan-200">{item.count}</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-700/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.35)] transition-all"
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

