"use client";

import { useEffect, useState } from "react";

// ─── Radar / Spider Chart ──────────────────────────────────────────────────

type RadarDimension = { label: string; value: number; color?: string };

type RadarChartProps = {
  dimensions: RadarDimension[];
  size?: number;
};

export function RadarChart({ dimensions, size = 220 }: RadarChartProps) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 80); return () => clearTimeout(t); }, []);

  const N = dimensions.length;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.32;
  const labelR = size * 0.48;

  const angles = Array.from({ length: N }, (_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / N);

  function point(radius: number, angleIndex: number) {
    return {
      x: cx + radius * Math.cos(angles[angleIndex]),
      y: cy + radius * Math.sin(angles[angleIndex]),
    };
  }

  function toPolygonPoints(pct: number) {
    return Array.from({ length: N }, (_, i) => {
      const p = point(maxR * pct, i);
      return `${p.x},${p.y}`;
    }).join(" ");
  }

  const dataPoints = dimensions.map((d, i) =>
    point(maxR * (animated ? Math.max(d.value, 3) / 100 : 0.03), i),
  );
  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto overflow-visible"
    >
      <defs>
        <radialGradient id="radarGradient" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#1ee3cf" stopOpacity="0.08" />
        </radialGradient>
        <filter id="radarGlow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Grid rings */}
      {gridLevels.map((lvl) => (
        <polygon
          key={lvl}
          points={toPolygonPoints(lvl)}
          fill="none"
          stroke={lvl === 1 ? "rgba(0,212,255,0.25)" : "rgba(255,255,255,0.07)"}
          strokeWidth={lvl === 1 ? 1.2 : 0.8}
        />
      ))}

      {/* Axis lines */}
      {Array.from({ length: N }, (_, i) => {
        const outer = point(maxR, i);
        return (
          <line
            key={i}
            x1={cx} y1={cy}
            x2={outer.x} y2={outer.y}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="0.8"
          />
        );
      })}

      {/* Data polygon */}
      <polygon
        points={dataPolygon}
        fill="url(#radarGradient)"
        stroke="#00d4ff"
        strokeWidth="1.8"
        filter="url(#radarGlow)"
        style={{ transition: "all 0.9s cubic-bezier(0.34,1.56,0.64,1)" }}
      />

      {/* Data point dots */}
      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x} cy={p.y} r="3.5"
          fill="#00d4ff"
          stroke="#0b0f19"
          strokeWidth="1.5"
          filter="url(#radarGlow)"
          style={{ transition: `all 0.9s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.05}s` }}
        />
      ))}

      {/* Axis labels */}
      {dimensions.map((d, i) => {
        const lp = point(labelR, i);
        const anchor = lp.x < cx - 4 ? "end" : lp.x > cx + 4 ? "start" : "middle";
        return (
          <g key={i}>
            <text
              x={lp.x} y={lp.y - 4}
              textAnchor={anchor}
              fill="rgba(148,163,184,0.9)"
              fontSize="9.5"
              fontFamily="inherit"
            >
              {d.label}
            </text>
            <text
              x={lp.x} y={lp.y + 8}
              textAnchor={anchor}
              fill="#00d4ff"
              fontSize="10"
              fontWeight="600"
              fontFamily="inherit"
            >
              {d.value}
            </text>
          </g>
        );
      })}

      {/* Center dot */}
      <circle cx={cx} cy={cy} r="2.5" fill="rgba(0,212,255,0.5)" />
    </svg>
  );
}

// ─── Donut / Ring Chart ────────────────────────────────────────────────────

type DonutSegment = { label: string; value: number; color: string; glow?: string };

type DonutChartProps = {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
};

export function DonutChart({ segments, size = 160, strokeWidth = 18, label, sublabel }: DonutChartProps) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 100); return () => clearTimeout(t); }, []);

  const cx = size / 2;
  const cy = size / 2;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;

  let cumulativePct = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto overflow-visible">
      <defs>
        {segments.map((seg) => (
          <filter key={seg.label} id={`glow-${seg.label}`}>
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        ))}
      </defs>

      {/* Track */}
      <circle cx={cx} cy={cy} r={radius} fill="none"
        stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} />

      {segments.map((seg) => {
        const pct = seg.value / total;
        const drawn = animated ? pct : 0;
        const dashArray = `${drawn * circumference} ${circumference}`;
        const offset = circumference * (0.25 - cumulativePct);
        cumulativePct += pct;

        return (
          <circle
            key={seg.label}
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
            strokeDashoffset={offset}
            strokeLinecap="butt"
            filter={`url(#glow-${seg.label})`}
            style={{
              transition: "stroke-dasharray 1s cubic-bezier(0.34,1.56,0.64,1)",
              filter: `drop-shadow(0 0 8px ${seg.glow ?? seg.color}88)`,
            }}
          />
        );
      })}

      {/* Center text */}
      {label && (
        <>
          <text x={cx} y={cy - 4} textAnchor="middle"
            fill="white" fontSize="20" fontWeight="700" fontFamily="inherit">
            {label}
          </text>
          {sublabel && (
            <text x={cx} y={cy + 13} textAnchor="middle"
              fill="rgba(148,163,184,0.8)" fontSize="9" fontFamily="inherit">
              {sublabel}
            </text>
          )}
        </>
      )}
    </svg>
  );
}

// ─── Histogram Bar ─────────────────────────────────────────────────────────

type HistogramData = { label: string; value: number };

type HistogramProps = {
  data: HistogramData[];
  height?: number;
  barColor?: string;
};

export function HistogramChart({ data, height = 120, barColor = "#00d4ff" }: HistogramProps) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 120); return () => clearTimeout(t); }, []);

  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex items-end gap-1.5" style={{ height }}>
      {data.map((d, i) => {
        const pct = (d.value / max) * 100;
        return (
          <div key={d.label} className="group flex flex-1 flex-col items-center gap-1">
            <div className="relative w-full flex-1 flex items-end">
              <div
                className="w-full rounded-t-sm transition-all duration-700"
                style={{
                  height: animated ? `${Math.max(pct, 4)}%` : "4%",
                  background: `linear-gradient(180deg, ${barColor}, ${barColor}66)`,
                  boxShadow: `0 0 10px ${barColor}55`,
                  transitionDelay: `${i * 40}ms`,
                }}
              />
              {d.value > 0 && (
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-cyan-300 opacity-0 group-hover:opacity-100 transition">
                  {d.value}
                </span>
              )}
            </div>
            <span className="text-[9px] text-slate-400">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Animated Number ───────────────────────────────────────────────────────

export function AnimatedNumber({ value, duration = 1200, suffix = "" }: { value: number; duration?: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (duration / 16);
    const id = window.setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); window.clearInterval(id); }
      else setDisplay(Math.round(start));
    }, 16);
    return () => window.clearInterval(id);
  }, [value, duration]);
  return <>{display}{suffix}</>;
}

// ─── Ring Gauge ────────────────────────────────────────────────────────────

export function RingGauge({ value, size = 72, color = "#00d4ff", label }: { value: number; size?: number; color?: string; label?: string }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 80); return () => clearTimeout(t); }, []);

  const stroke = 7;
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const drawn = animated ? (value / 100) * circ : 0;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeDasharray={`${drawn} ${circ}`}
          strokeLinecap="round"
          style={{
            transition: "stroke-dasharray 1s cubic-bezier(0.34,1.56,0.64,1)",
            filter: `drop-shadow(0 0 6px ${color}99)`,
          }}
        />
        <text x={size / 2} y={size / 2 + 5}
          textAnchor="middle" fill="white"
          fontSize="13" fontWeight="700"
          fontFamily="inherit"
          style={{ transform: `rotate(90deg)`, transformOrigin: `${size / 2}px ${size / 2}px` }}
        >
          {value}
        </text>
      </svg>
      {label && <span className="text-[10px] text-slate-400">{label}</span>}
    </div>
  );
}
