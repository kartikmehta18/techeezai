import { PixelField } from "./pixel-field";

// Everything is drawn on a floor seen from the corner: u runs down to the right, v down to the
// left, z straight up. Units are picture pixels, measured from the middle of a layer's top face.
const COS = 0.866;
const at = (u: number, v: number, z = 0): [number, number] => [(u - v) * COS, (u + v) / 2 - z];
const points = (...corners: [number, number][]) =>
  corners.map((corner) => corner.map((n) => n.toFixed(1)).join()).join(" ");
const flat = (size: number, z = 0) =>
  points(at(-size, -size, z), at(size, -size, z), at(size, size, z), at(-size, size, z));

// Transforms that lay a drawing on the floor, or stand it on a block's left or right side.
const onFloor = (z = 0) => `matrix(${COS} .5 ${-COS} .5 0 ${-z})`;
const onLeft = (half: number) => `matrix(${COS} .5 0 1 ${-half * 2 * COS} 0)`;
const onRight = (half: number) => `matrix(${COS} -.5 0 1 0 ${half})`;

const LINE = "var(--color-mark)";
const HALF = 95;

type BoxProps = { u?: number; v?: number; w: number; d?: number; h: number; bright?: boolean };

function Box({ u = 0, v = 0, w, d = w, h, bright = false }: BoxProps) {
  const [u1, u2, v1, v2] = [u - w / 2, u + w / 2, v - d / 2, v + d / 2];
  return (
    <g stroke={LINE} strokeLinejoin="round">
      <polygon
        points={points(at(u1, v2, h), at(u2, v2, h), at(u2, v2), at(u1, v2))}
        fill={bright ? "url(#build-column-left)" : "var(--color-panel)"}
      />
      <polygon
        points={points(at(u2, v2, h), at(u2, v1, h), at(u2, v1), at(u2, v2))}
        fill={bright ? "url(#build-column-right)" : "var(--color-control)"}
      />
      <polygon
        points={points(at(u1, v1, h), at(u2, v1, h), at(u2, v2, h), at(u1, v2, h))}
        fill={bright ? "var(--color-ink)" : "var(--color-panel)"}
      />
    </g>
  );
}

/** A block with its top face at height 0. */
function Plate({ depth }: { depth: number }) {
  return (
    <>
      <g transform={`translate(0 ${depth})`}>
        <Box w={HALF * 2} h={depth} />
      </g>
      <polygon points={flat(HALF - 6)} fill="none" stroke={LINE} strokeDasharray="4 3" />
      {/* Light catches the two edges nearest the reader. */}
      <polyline
        points={points(at(-HALF, HALF), at(HALF, HALF), at(HALF, -HALF))}
        fill="none"
        stroke="url(#build-edge)"
      />
    </>
  );
}

const CORNER = HALF + 20.5;

/** A dashed square around a layer, with a mark on each corner of the frame. */
function Slice() {
  return (
    <>
      <polygon points={flat(CORNER)} fill="none" stroke={LINE} strokeDasharray="3 5" />
      {[at(-CORNER, CORNER), at(CORNER, -CORNER), at(CORNER, CORNER)].map(([x, y]) => (
        <rect key={x} x={x - 2} y={y - 2} width="4" height="4" fill="var(--color-muted)" />
      ))}
    </>
  );
}

/** A small label that faces the reader and names the result. */
function Tag({ x, y, width, children }: { x: number; y: number; width: number; children: string }) {
  return (
    <g className="build-tag" transform={`translate(${x} ${y})`}>
      <rect width={width} height="32" rx="16" fill="var(--color-page)" stroke="var(--color-muted)" />
      <path d="m14 16 4 4 7-8" fill="none" stroke="currentColor" strokeWidth="2" />
      <text x="33" y="21" fontSize="14" fontWeight="500" letterSpacing="-.3" fill="currentColor">
        {children}
      </text>
    </g>
  );
}

/** The chip in the middle of the top layer. */
function Chip() {
  return (
    <>
      <polygon points={flat(34)} fill="var(--color-page)" stroke={LINE} />
      <Box w={56} h={20} />
      <polygon points={flat(23, 20)} fill="var(--color-page)" stroke="var(--color-muted)" />
      <ellipse cy="-20" rx="38" ry="22" fill="url(#build-glow)" />
      <text
        transform={onFloor(20)}
        textAnchor="middle"
        y="9"
        fontSize="25"
        fontWeight="600"
        fill="currentColor"
      >
        AI
      </text>
      {[-16, -8, 0].map((u) => {
        const [cx, cy] = at(u, 28, 8);
        return (
          <g key={u}>
            <circle cx={cx} cy={cy} r="5" fill="url(#build-glow)" />
            <circle cx={cx} cy={cy} r="1.300" fill="currentColor" />
          </g>
        );
      })}
      <Tag x={34} y={62} width={124}>
        Invoice paid
      </Tag>
    </>
  );
}

const BARS = [18, 32, 26, 48, 68];

/** A chart that grows out of the middle layer. */
function Chart({ active }: { active: boolean }) {
  return (
    <>
      {BARS.map((height, index) => {
        const u = -50 + index * 28;
        return (
          // The bar rises through a window that ends at its own foot.
          <g key={u} clipPath={`url(#build-bar-${index})`}>
            <clipPath id={`build-bar-${index}`}>
              <polygon points={points(at(u - 11, 67, 99), at(u - 11, 67), at(u + 11, 67), at(u + 11, 45), at(u + 11, 45, 99))} />
            </clipPath>
            <g
              className="transition-[translate] duration-700 ease-out motion-reduce:transition-none"
              style={{
                translate: `0 ${active ? 0 : height * 0.6}px`,
                transitionDelay: active ? `${200 + index * 70}ms` : "0ms",
              }}
            >
              <Box u={u} v={56} w={20} h={height} bright={index === BARS.length - 1} />
            </g>
          </g>
        );
      })}
      <Tag x={22} y={-66} width={136}>
        New customer
      </Tag>
    </>
  );
}

const DEPTH = 92;

/** A block with a web page on one side, where a visitor books a day. */
function Website() {
  return (
    <>
      <g transform={onFloor()} stroke={LINE} strokeWidth="2">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${22 + i * 6} 30V74`} />
        ))}
      </g>

      <g transform={onLeft(HALF)}>
        <rect x="8" y="9" width="174" height="75" rx="4" fill="var(--color-page)" stroke="var(--color-muted)" />
        <path d="M8 23H182" stroke={LINE} />
        <path d="M14 14h4v4h-4zM21 14h4v4h-4zM28 14h4v4h-4z" fill="var(--color-muted)" />
        <rect x="42" y="12.500" width="90" height="7" rx="3.500" fill="var(--color-line)" />
        <path d="M18 34H84M18 42H66" stroke="currentColor" strokeWidth="5" />
        <path d="M18 51H78" stroke={LINE} strokeWidth="3" />
        <rect className="build-button" x="18" y="59" width="46" height="18" rx="9" fill="currentColor" />
        <text x="41" y="72" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-page)">
          Book
        </text>
        {Array.from({ length: 20 }, (_, day) => (
          <rect
            key={day}
            x={106 + (day % 5) * 14}
            y={31 + Math.floor(day / 5) * 12}
            width="10"
            height="8"
            rx="1"
            fill={day === 13 ? "currentColor" : "var(--color-line)"}
          />
        ))}
        <path
          className="build-cursor"
          d="M0 0v14l4-3.500 3 6 3-1.500-3-6h5z"
          fill="currentColor"
          stroke="var(--color-page)"
        />
      </g>

      <g transform={onRight(HALF)} fill="none" stroke="var(--color-muted)">
        <circle cx="42" cy="46" r="25" />
        <ellipse cx="42" cy="46" rx="11" ry="25" />
        <path d="M17 46H67M42 21V71M21 33H63M21 59H63" />
        <path
          d={Array.from({ length: 11 }, (_, i) => `M${90 + i * 8} 30V62`).join("")}
          stroke={LINE}
          strokeWidth="2"
        />
      </g>
      <Tag x={-200} y={134} width={136}>
        Booking made
      </Tag>
    </>
  );
}

// The side of the pixel square on a layer.
const FIELD = 170;
const WIDTH = 440;
const HEIGHT = 595;
// Where the middle of each top face sits, from the top layer down.
const LEVELS = [165, 270, 375];
const LIFT = 48;
// The frame leaves room above for the layers that move up.
const TOP = LEVELS[0] - LIFT;
const BOTTOM = LEVELS[2] + DEPTH;

const view = `${-WIDTH / 2} 0 ${WIDTH} ${HEIGHT}`;

/** One layer: its block, the pixels lying on it, and whatever stands on top of them. */
function Layer({ index, active, paused }: { index: number; active: number; paused: boolean }) {
  const on = index === active;
  const place = `translate(0 ${LEVELS[index]})`;

  return (
    <div
      data-active={on}
      className="build-layer absolute inset-0 text-ink"
      style={{ translate: `0 ${index < active ? (-100 * LIFT) / HEIGHT : 0}%` }}
    >
      <svg viewBox={view} className="absolute inset-0 size-full">
        <g transform={place}>
          <Slice />
          <Plate depth={index === 2 ? DEPTH : 14} />
        </g>
      </svg>
      {index < 2 && (
        <div
          className="absolute"
          style={{
            left: `${50 - (100 * FIELD * COS) / WIDTH}%`,
            top: `${(100 * (LEVELS[index] - FIELD / 2)) / HEIGHT}%`,
            width: `${(200 * FIELD * COS) / WIDTH}%`,
            height: `${(100 * FIELD) / HEIGHT}%`,
          }}
        >
          <PixelField
            kind={index === 0 ? "ripple" : "traffic"}
            running={on && !paused}
            className="size-full"
          />
        </div>
      )}
      <svg viewBox={view} className="absolute inset-0 size-full">
        <g transform={place}>
          {index === 0 && <Chip />}
          {index === 1 && <Chart active={on} />}
          {index === 2 && <Website />}
        </g>
      </svg>
    </div>
  );
}

/** Three things we build, as layers in a frame. The active one lights up and gets more room. */
export function BuildStack({ active, paused }: { active: number; paused: boolean }) {
  return (
    <div
      aria-hidden
      data-paused={paused}
      className="build-stack relative aspect-[440/595] w-full max-w-[280px] select-none sm:max-w-[390px] xl:max-w-[420px]"
    >
      <span
        className="build-halo absolute inset-x-[-15%] aspect-[1.4] -translate-y-1/2"
        style={{ top: `${(100 * (LEVELS[active] + (active === 2 ? DEPTH / 2 : 0))) / HEIGHT}%` }}
      />
      <svg viewBox={view} className="absolute inset-0 size-full" fill="none" stroke="var(--color-line)">
        <defs>
          <radialGradient id="build-glow">
            <stop stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {/* The bright column is white at the top and sinks into the dark. */}
          {[
            { id: "build-column-left", top: "#e6e6e6", foot: "#2a2a2a" },
            { id: "build-column-right", top: "#8a8a8a", foot: "#161616" },
          ].map(({ id, top, foot }) => (
            <linearGradient key={id} id={id} x2="0" y2="1">
              <stop stopColor={top} />
              <stop offset="1" stopColor={foot} />
            </linearGradient>
          ))}
          <linearGradient id="build-edge">
            <stop stopColor="var(--color-mark)" />
            <stop offset="0.5" stopColor="var(--color-ink)" />
            <stop offset="1" stopColor="var(--color-mark)" />
          </linearGradient>
        </defs>
        <path d={`M-200 ${TOP}V${BOTTOM}M200 ${TOP}V${BOTTOM}`} />
        {[TOP, BOTTOM].map((y) => (
          <polygon
            key={y}
            points={flat(CORNER)}
            transform={`translate(0 ${y})`}
            strokeDasharray="4 4"
          />
        ))}
      </svg>
      {/* Drawn from the bottom up, so each layer covers the one below it. */}
      {[2, 1, 0].map((index) => (
        <Layer key={index} index={index} active={active} paused={paused} />
      ))}
    </div>
  );
}

const small = { w: 34, h: 5 };

/** The same three shapes, small enough to sit beside a line of text. */
export function BuildIcon({ index }: { index: number }) {
  return (
    <svg viewBox="-32 -24 64 48" className="h-12 w-16 shrink-0 text-ink">
      {index === 0 && (
        <>
          <Box {...small} />
          <g transform="translate(0 -5)">
            <Box w={14} h={6} bright />
          </g>
        </>
      )}
      {index === 1 && (
        <>
          <Box {...small} />
          <g transform="translate(0 -5)">
            <Box u={-9} v={6} w={7} h={5} />
            <Box u={1} v={6} w={7} h={10} />
            <Box u={11} v={6} w={7} h={16} bright />
          </g>
        </>
      )}
      {index === 2 && (
        <g transform="translate(0 7)">
          <Box w={32} h={14} />
          <g transform={`translate(0 -14) ${onLeft(16)}`}>
            <path d="M4 3H28V11H4z" fill="currentColor" />
          </g>
        </g>
      )}
    </svg>
  );
}
