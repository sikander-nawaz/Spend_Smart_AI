/** A small line of this month's real balance, day by day. */
export function BalanceLine({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const range = Math.max(...points) - min || 1;
  const d = points
    .map((v, i) => `${i ? "L" : "M"}${(i / (points.length - 1)) * 300} ${56 - ((v - min) / range) * 50}`)
    .join(" ");
  return (
    <svg viewBox="0 0 300 62" preserveAspectRatio="none" className="mt-4 h-16 w-full" aria-hidden>
      <path d={d} pathLength={1} className="draw" fill="none" stroke="#7ef0cb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
