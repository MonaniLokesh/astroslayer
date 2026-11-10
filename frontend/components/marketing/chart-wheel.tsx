export function ChartWheel({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`chart-wheel ${className}`}
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="0.6" />
      <circle cx="200" cy="200" r="140" stroke="currentColor" strokeWidth="0.5" />
      <circle cx="200" cy="200" r="90" stroke="currentColor" strokeWidth="0.5" />
      <circle cx="200" cy="200" r="8" fill="currentColor" opacity="0.5" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 200 + Math.cos(angle) * 90;
        const y1 = 200 + Math.sin(angle) * 90;
        const x2 = 200 + Math.cos(angle) * 180;
        const y2 = 200 + Math.sin(angle) * 180;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="0.5"
          />
        );
      })}
    </svg>
  );
}
