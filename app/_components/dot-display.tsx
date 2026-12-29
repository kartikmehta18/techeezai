// Large pictures on a 13 x 13 dot grid. "x" is bright, "o" is dim, "." is barely lit.
const PICTURES = {
  invoice: [
    ".............",
    "..xxxxxxx....",
    "..x.....xx...",
    "..x.....xxx..",
    "..x.......x..",
    "..x.ooooo.x..",
    "..x.......x..",
    "..x.ooooo.x..",
    "..x.......x..",
    "..x.ooo...x..",
    "..x.......x..",
    "..xxxxxxxxx..",
    ".............",
  ],
  question: [
    ".............",
    "....xxxxx....",
    "...xxxxxxx...",
    "..xxx...xxx..",
    "..xxx...xxx..",
    "........xxx..",
    ".......xxx...",
    ".....xxxx....",
    ".....xxx.....",
    ".....xxx.....",
    ".............",
    ".....xxx.....",
    ".....xxx.....",
  ],
  yes: [
    ".............",
    ".............",
    "...........x.",
    "..........xxx",
    ".........xxx.",
    "........xxx..",
    ".x.....xxx...",
    "xxx...xxx....",
    ".xxx.xxx.....",
    "..xxxxx......",
    "...xxx.......",
    "....x........",
    ".............",
  ],
  no: [
    ".............",
    "..x.......x..",
    ".xxx.....xxx.",
    "..xxx...xxx..",
    "...xxx.xxx...",
    "....xxxxx....",
    ".....xxx.....",
    "....xxxxx....",
    "...xxx.xxx...",
    "..xxx...xxx..",
    ".xxx.....xxx.",
    "..x.......x..",
    ".............",
  ],
};

const LIGHT: Record<string, number> = { x: 1, o: 0.45, ".": 0.09 };

type Props = { picture: keyof typeof PICTURES; scanning?: boolean; className?: string };

/** Changing `picture` flips the dots one by one; `scanning` moves a line of light down it. */
export function DotDisplay({ picture, scanning = false, className = "" }: Props) {
  return (
    <svg viewBox="0 0 101 101" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden>
      {PICTURES[picture].map((row, y) => (
        <g key={y}>
          {[...row].map((cell, x) => (
            <rect
              key={x}
              x={x * 8}
              y={y * 8}
              width="5"
              height="5"
              rx="1"
              className="transition-opacity duration-300 motion-reduce:transition-none"
              style={{ opacity: LIGHT[cell], transitionDelay: `${(x + y) * 14}ms` }}
            />
          ))}
        </g>
      ))}
      {scanning && <rect className="scan-line" x="0" y="0" width="101" height="2" />}
    </svg>
  );
}
