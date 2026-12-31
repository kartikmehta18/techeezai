// Small glyphs drawn on the same dot grid as the hero background.
const GLYPHS = {
  t: ["xxxxx", "..x..", "..x..", "..x..", "..x.."],
  menu: ["xxxxx", ".....", "xxxxx", ".....", "xxxxx"],
  close: ["x...x", ".x.x.", "..x..", ".x.x.", "x...x"],
  down: ["..x..", "..x..", "x.x.x", ".xxx.", "..x.."],
  up: ["..x..", ".xxx.", "x.x.x", "..x..", "..x.."],
  right: [".x...", "..x..", "...x.", "..x..", ".x..."],
  out: ["..xxx", "...xx", "..x.x", ".x...", "x...."],
  check: ["....x", "...x.", "x.x..", ".x...", "....."],
  plus: ["..x..", "..x..", "xxxxx", "..x..", "..x.."],
  pause: ["x..x", "x..x", "x..x", "x..x"],
  play: ["x...", "xxx.", "xxx.", "x..."],
};

type Props = { glyph: keyof typeof GLYPHS; className?: string };

export function DotIcon({ glyph, className = "" }: Props) {
  const rows = GLYPHS[glyph];
  const size = rows.length * 4 - 1;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      fill="currentColor"
      aria-hidden
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "x" ? (
            <rect key={`${x}-${y}`} x={x * 4} y={y * 4} width="3" height="3" rx="0.75" />
          ) : null,
        ),
      )}
    </svg>
  );
}
