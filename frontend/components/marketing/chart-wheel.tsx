import { ZODIAC } from "@/lib/zodiac";

const r2 = (n: number) => Math.round(n * 100) / 100;

function at(radius: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: r2(200 + Math.cos(a) * radius), y: r2(200 + Math.sin(a) * radius) };
}

export function ChartWheel({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <g className="origin-center animate-[spin_160s_linear_infinite] [transform-box:fill-box]">
        <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1 5" />
        <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="200" cy="200" r="148" stroke="currentColor" strokeWidth="0.5" />
        {ZODIAC.map((z, i) => {
          const p = at(164, i * 30 - 75);
          return (
            <text
              key={z.name}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="14"
              fill="currentColor"
            >
              {z.glyph}
            </text>
          );
        })}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = at(148, i * 30);
          const b = at(180, i * 30);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth="0.5" />;
        })}
      </g>
      <g className="origin-center animate-[spin_90s_linear_infinite_reverse] [transform-box:fill-box]">
        <circle cx="200" cy="200" r="100" stroke="currentColor" strokeWidth="0.5" />
        {Array.from({ length: 6 }).map((_, i) => {
          const a = at(100, i * 60);
          const b = at(100, i * 60 + 120);
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="currentColor"
              strokeWidth="0.4"
              opacity="0.7"
            />
          );
        })}
      </g>
      <circle cx="200" cy="200" r="4" fill="currentColor" />
    </svg>
  );
}
