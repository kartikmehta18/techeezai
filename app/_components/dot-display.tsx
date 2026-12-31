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
  parcel: [
    ".............",
    ".............",
    ".xxxxxxxxxxx.",
    ".x...ooo...x.",
    ".x...ooo...x.",
    ".xxxxxxxxxxx.",
    ".x.........x.",
    ".x.........x.",
    ".x.........x.",
    ".x.ooo.....x.",
    ".xxxxxxxxxxx.",
    ".............",
    ".............",
  ],
  calendar: [
    ".............",
    "...x.....x...",
    ".xxxxxxxxxxx.",
    ".xxxxxxxxxxx.",
    ".x.........x.",
    ".x.o.o.o.o.x.",
    ".x.........x.",
    ".x.o.o.x.o.x.",
    ".x.........x.",
    ".x.o.o.o...x.",
    ".x.........x.",
    ".xxxxxxxxxxx.",
    ".............",
  ],
  image: [
    ".............",
    ".............",
    ".xxxxxxxxxxx.",
    ".x.........x.",
    ".x......oo.x.",
    ".x......oo.x.",
    ".x...o.....x.",
    ".x..ooo..o.x.",
    ".x.ooooooo.x.",
    ".x.ooooooo.x.",
    ".xxxxxxxxxxx.",
    ".............",
    ".............",
  ],
  person: [
    ".............",
    ".....xxx.....",
    "....xooox....",
    "....xooox....",
    "....xooox....",
    ".....xxx.....",
    ".............",
    "...xxxxxxx...",
    "..xooooooox..",
    ".xooooooooox.",
    ".xooooooooox.",
    ".xxxxxxxxxxx.",
    ".............",
  ],
  envelope: [
    ".............",
    ".............",
    ".xxxxxxxxxxx.",
    ".xx.......xx.",
    ".x.x.....x.x.",
    ".x..x...x..x.",
    ".x...x.x...x.",
    ".x....x....x.",
    ".x.........x.",
    ".x.........x.",
    ".xxxxxxxxxxx.",
    ".............",
    ".............",
  ],
  clock: [
    ".............",
    "....xxxxx....",
    "..xx.....xx..",
    "..x...x...x..",
    ".x....x....x.",
    ".x....x....x.",
    ".x....xxx..x.",
    ".x.........x.",
    ".x.........x.",
    "..x.......x..",
    "..xx.....xx..",
    "....xxxxx....",
    ".............",
  ],
  sheet: [
    ".............",
    ".xxxxxxxxxxx.",
    ".xxxxxxxxxxx.",
    ".x..o...o..x.",
    ".x..o...o..x.",
    ".xooooooooox.",
    ".x..o...o..x.",
    ".x..o...o..x.",
    ".xooooooooox.",
    ".x..o...o..x.",
    ".x..o...o..x.",
    ".xxxxxxxxxxx.",
    ".............",
  ],
  blank: Array<string>(13).fill("............."),
  phone: [
    ".............",
    "...xxxxxxx...",
    "...x.ooo.x...",
    "...x.....x...",
    "...x.....x...",
    "...x.....x...",
    "...x.....x...",
    "...x.....x...",
    "...x.....x...",
    "...x.....x...",
    "...x..o..x...",
    "...xxxxxxx...",
    ".............",
  ],
  lamp: [
    ".............",
    "....xxxxx....",
    "...xxxxxxx...",
    "...xxxxxxx...",
    "..xxxxxxxxx..",
    "..xxxxxxxxx..",
    "......x..o...",
    "......x..o...",
    "......x......",
    "......x......",
    "......x......",
    "...xxxxxxx...",
    ".............",
  ],
  headphones: [
    ".............",
    "....xxxxx....",
    "..xx.....xx..",
    ".xx.......xx.",
    ".x.........x.",
    ".x.........x.",
    "xxx.......xxx",
    "xxx.......xxx",
    "xxx.......xxx",
    "xxx.......xxx",
    "xxx.......xxx",
    ".............",
    ".............",
  ],
  chair: [
    ".............",
    "....xxxxx....",
    "....xooox....",
    "....xooox....",
    "....xooox....",
    "....xxxxx....",
    "......x......",
    "..xxxxxxxxx..",
    "..xxxxxxxxx..",
    "......x......",
    "......x......",
    "....xxxxx....",
    "...x..x..x...",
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

// Digits are 5 dots wide and 7 tall, so two of them fit side by side in a picture.
const DIGITS = [
  ["xxxxx", "x...x", "x...x", "x...x", "x...x", "x...x", "xxxxx"],
  ["..x..", ".xx..", "..x..", "..x..", "..x..", "..x..", ".xxx."],
  ["xxxxx", "....x", "....x", "xxxxx", "x....", "x....", "xxxxx"],
  ["xxxxx", "....x", "....x", ".xxxx", "....x", "....x", "xxxxx"],
  ["x...x", "x...x", "x...x", "xxxxx", "....x", "....x", "....x"],
  ["xxxxx", "x....", "x....", "xxxxx", "....x", "....x", "xxxxx"],
  ["xxxxx", "x....", "x....", "xxxxx", "x...x", "x...x", "xxxxx"],
  ["xxxxx", "....x", "....x", "...x.", "..x..", "..x..", "..x.."],
  ["xxxxx", "x...x", "x...x", "xxxxx", "x...x", "x...x", "xxxxx"],
  ["xxxxx", "x...x", "x...x", "xxxxx", "....x", "....x", "xxxxx"],
];

/** A whole number from 0 to 99 as a picture. */
function drawNumber(value: number) {
  const blank = Array<string>(3).fill(".............");
  const [tens, ones] = [DIGITS[Math.floor(value / 10)], DIGITS[value % 10]];
  return [...blank, ...tens.map((row, y) => `.${row}.${ones[y]}.`), ...blank];
}

type Props = {
  picture: keyof typeof PICTURES | number;
  scanning?: boolean;
  className?: string;
};

/**
 * Changing `picture` flips the dots one by one; `scanning` moves a line of light down it.
 * A number from 0 to 99 is drawn as digits, which change at once so they can count.
 */
export function DotDisplay({ picture, scanning = false, className = "" }: Props) {
  const counting = typeof picture === "number";
  const rows = counting ? drawNumber(picture) : PICTURES[picture];

  return (
    <svg viewBox="0 0 101 101" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden>
      {rows.map((row, y) => (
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
              style={{
                opacity: LIGHT[cell],
                transitionDelay: counting ? undefined : `${(x + y) * 14}ms`,
                transitionDuration: counting ? "80ms" : undefined,
              }}
            />
          ))}
        </g>
      ))}
      {scanning && <rect className="scan-line" x="0" y="0" width="101" height="2" />}
    </svg>
  );
}
