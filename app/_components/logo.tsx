// A "T" drawn on the same dot grid as the hero background.
const DOTS = [
  [0, 0], [1, 0], [2, 0], [3, 0], [4, 0],
  [2, 1], [2, 2], [2, 3], [2, 4],
];

export function Logo() {
  return (
    <span className="flex items-center gap-3 text-xl font-medium tracking-[-0.05em]">
      <svg viewBox="0 0 19 19" className="size-[19px]" fill="currentColor" aria-hidden>
        {DOTS.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x * 4} y={y * 4} width="3" height="3" rx="0.75" />
        ))}
      </svg>
      TechEezAI
    </span>
  );
}
