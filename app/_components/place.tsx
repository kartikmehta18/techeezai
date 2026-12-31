import type { CSSProperties, ReactNode } from "react";
import { hash } from "../_lib/hash";
import { at, Box, COS, flat, LINE, points } from "./iso";
import { PixelField } from "./pixel-field";

// Half a plot. Plots are as wide as their pictures, so pictures side by side make one street.
const PLOT = 88;
const LEFT = -2 * PLOT * COS;
const WIDTH = -2 * LEFT;
const TOP = -238;
const HEIGHT = 332;
const VIEW = `${LEFT} ${TOP} ${WIDTH} ${HEIGHT}`;

type BlockProps = {
  u?: number;
  v?: number;
  z?: number;
  w: number;
  d?: number;
  h: number;
  /** Drawings for the two sides that face the reader, measured from their top left corner. */
  left?: ReactNode;
  right?: ReactNode;
};

/** A block at any height, with room for a drawing on each side. */
function Block({ u = 0, v = 0, z = 0, w, d = w, h, left, right }: BlockProps) {
  const side = (from: [number, number], slope: number) =>
    `matrix(${COS} ${slope} 0 1 ${from[0]} ${from[1]})`;
  return (
    <g transform={`translate(0 ${-z})`}>
      <Box u={u} v={v} w={w} d={d} h={h} />
      {left && <g transform={side(at(u - w / 2, v + d / 2, h), 0.5)}>{left}</g>}
      {right && <g transform={side(at(u + w / 2, v + d / 2, h), -0.5)}>{right}</g>}
    </g>
  );
}

type WindowsProps = {
  x: number;
  y: number;
  columns: number;
  rows: number;
  w: number;
  h: number;
  gap?: number;
  /** How many of them light up, from 0 to 1. */
  lit?: number;
};

/** Windows that come on one after another when the place is chosen. */
function Windows({ x, y, columns, rows, w, h, gap = 5, lit = 0.7 }: WindowsProps) {
  return Array.from({ length: columns * rows }, (_, index) => {
    const [column, row] = [index % columns, Math.floor(index / columns)];
    const roll = hash(column + x * 7, row + columns * 3);
    return (
      <rect
        key={index}
        x={x + column * (w + gap)}
        y={y + row * (h + gap)}
        width={w}
        height={h}
        className={roll < lit ? "place-light" : "place-dark"}
        style={{ "--delay": `${Math.round(hash(row, column + x) * 450)}ms` } as CSSProperties}
      />
    );
  });
}

/** An office with columns and a coin over the door. */
function Bank() {
  const roof = (u: number) => points(at(u, 48), at(u, -48), at(0, -48, 30), at(0, 48, 30));
  return (
    <>
      <Block w={132} d={112} h={5} />
      <Block z={5} w={122} d={102} h={5} />
      <Block
        z={10}
        w={92}
        d={72}
        h={58}
        left={
          <>
            <rect x="4" y="8" width="20" height="36" className="place-light" />
            <rect x="36" y="8" width="20" height="50" className="place-light" />
            <path d="M46 8v50" stroke="var(--color-page)" strokeWidth="2" />
            <rect x="68" y="8" width="20" height="36" className="place-light" />
          </>
        }
        right={<Windows x={8} y={8} columns={2} rows={1} w={22} h={36} gap={12} lit={1} />}
      />
      {[-38, 0, 38].map((v) => (
        <Block key={v} z={10} u={52} v={v} w={7} h={58} />
      ))}
      {[-52, -18, 18, 52].map((u) => (
        <Block key={u} z={10} u={u} v={42} w={7} h={58} />
      ))}
      <Block z={68} w={118} d={96} h={8} />
      <g transform="translate(0 -76)" stroke={LINE} strokeLinejoin="round">
        <polygon points={roof(-59)} fill="var(--color-panel)" />
        <polygon points={roof(59)} fill="var(--color-control)" />
        <polygon points={points(at(-59, 48), at(59, 48), at(0, 48, 30))} fill="var(--color-page)" />
        <g transform={`matrix(${COS} .5 0 1 ${at(0, 48, 11).join(" ")})`} stroke="none">
          <circle r="8.500" className="place-light" />
          <text y="4.500" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-page)">
            $
          </text>
        </g>
      </g>
    </>
  );
}

/** A shop with a striped awning, and parcels waiting outside. */
function Shop() {
  const stripe = 120 / 10;
  return (
    <>
      <Block
        u={-6}
        v={-8}
        w={116}
        d={92}
        h={62}
        left={
          <>
            <rect x="8" y="14" width="66" height="38" className="place-light" />
            <path d="M30 14V52M52 14V52" stroke="var(--color-page)" strokeWidth="2" />
            <rect x="84" y="14" width="22" height="48" className="place-light" />
            <path d="M101 38v6" stroke="var(--color-page)" strokeWidth="2" />
          </>
        }
        right={<Windows x={12} y={18} columns={3} rows={1} w={18} h={20} gap={7} lit={0.9} />}
      />
      <Block
        z={62}
        u={-6}
        v={18}
        w={84}
        d={6}
        h={26}
        left={
          <text
            x="42"
            y="19"
            textAnchor="middle"
            fontSize="17"
            fontWeight="700"
            letterSpacing="2"
            className="place-light"
          >
            STORE
          </text>
        }
      />
      <g stroke={LINE} strokeLinejoin="round">
        {Array.from({ length: 10 }, (_, index) => {
          const [a, b] = [-66 + index * stripe, -66 + (index + 1) * stripe];
          return (
            <polygon
              key={index}
              points={points(at(a, 38, 54), at(b, 38, 54), at(b, 58, 42), at(b, 58, 36), at(a, 58, 36), at(a, 58, 42))}
              fill={index % 2 ? "var(--color-panel)" : undefined}
              className={index % 2 ? undefined : "place-light"}
            />
          );
        })}
      </g>
      {[
        { u: 70, v: -22, z: 0, w: 20, h: 16 },
        { u: 70, v: 4, z: 0, w: 22, h: 18 },
        { u: 70, v: 3, z: 18, w: 15, h: 12 },
      ].map(({ w, h, ...place }) => (
        <Block
          key={`${place.v}`}
          {...place}
          w={w}
          h={h}
          left={<rect x={w / 2 - 2} width="4" height={h / 2} className="place-light" />}
          right={<rect x={w / 2 - 2} width="4" height={h / 2} className="place-light" />}
        />
      ))}
    </>
  );
}

/** A clinic: two floors, a waiting room and a cross over the door. */
function Clinic() {
  return (
    <>
      <Block
        u={-14}
        v={-6}
        w={96}
        d={96}
        h={104}
        left={
          <>
            <path d="M42 8h12v9h9v12h-9v9h-12v-9h-9v-12h9z" className="place-light" />
            <Windows x={9} y={48} columns={4} rows={1} w={15} h={16} gap={6} lit={0.75} />
            <Windows x={9} y={76} columns={1} rows={1} w={15} h={16} lit={1} />
            <rect x="37" y="74" width="22" height="30" className="place-light" />
            <path d="M48 74v30" stroke="var(--color-page)" strokeWidth="2" />
            <Windows x={72} y={76} columns={1} rows={1} w={15} h={16} lit={1} />
          </>
        }
        right={<Windows x={10} y={14} columns={4} rows={2} w={14} h={16} gap={7} lit={0.7} />}
      />
      <Block z={104} u={-28} v={-22} w={36} d={36} h={9} />
      <Block z={30} u={-14} v={50} w={40} d={16} h={4} />
      <Block
        u={54}
        v={-2}
        w={40}
        d={76}
        h={42}
        left={<Windows x={7} y={10} columns={1} rows={1} w={26} h={20} lit={1} />}
        right={<Windows x={8} y={10} columns={3} rows={1} w={16} h={20} gap={6} lit={0.8} />}
      />
    </>
  );
}

/** A studio with its latest picture on the roof. */
function Studio() {
  return (
    <>
      <Block
        w={118}
        d={96}
        h={72}
        left={
          <>
            <Windows x={8} y={10} columns={5} rows={1} w={16} h={18} gap={5.500} lit={0.75} />
            <Windows x={8} y={40} columns={3} rows={1} w={16} h={18} gap={5.500} lit={0.75} />
            <rect x="78" y="38" width="24" height="34" className="place-light" />
            <path d="M90 38v34" stroke="var(--color-page)" strokeWidth="2" />
          </>
        }
        right={<Windows x={9} y={10} columns={4} rows={2} w={15} h={18} gap={6} lit={0.6} />}
      />
      {[-44, 0, 44].map((u) => (
        <Block key={u} z={72} u={u} v={8} w={4} h={14} />
      ))}
      <Block
        z={86}
        v={8}
        w={124}
        d={7}
        h={74}
        left={
          <>
            <rect x="5" y="5" width="114" height="64" className="place-light" />
            <circle cx="92" cy="23" r="8" fill="var(--color-page)" />
            <path d="M5 69V56L38 26 62 50 76 38 119 69Z" fill="var(--color-page)" />
            <path d="M22 69 38 54 53 69Z" className="place-light" />
          </>
        }
      />
    </>
  );
}

/** A tower that is still growing. */
function Tower() {
  return (
    <>
      <Block
        w={116}
        h={20}
        left={<Windows x={8} y={6} columns={6} rows={1} w={12} h={8} gap={5.500} lit={0.8} />}
        right={<Windows x={8} y={6} columns={6} rows={1} w={12} h={8} gap={5.500} lit={0.6} />}
      />
      <Block
        z={20}
        w={78}
        h={130}
        left={<Windows x={7} y={8} columns={5} rows={9} w={9.200} h={8.500} gap={4.500} lit={0.68} />}
        right={<Windows x={7} y={8} columns={5} rows={9} w={9.200} h={8.500} gap={4.500} lit={0.5} />}
      />
      <Block
        z={150}
        w={52}
        h={30}
        left={<Windows x={6} y={7} columns={4} rows={2} w={7} h={6.500} gap={4} lit={0.9} />}
        right={<Windows x={6} y={7} columns={4} rows={2} w={7} h={6.500} gap={4} lit={0.6} />}
      />
      <path d="M0 -180V-216" stroke="var(--color-muted)" strokeWidth="1.500" />
      <circle cy="-218" r="12" fill="url(#place-glow)" className="place-beacon" />
      <circle cy="-218" r="2.500" className="place-light" />
    </>
  );
}

const PLACES = { bank: Bank, shop: Shop, clinic: Clinic, studio: Studio, tower: Tower };
export type PlaceName = keyof typeof PLACES;

/** The light and lines that all places share. Draw it once, before the first place. */
export function PlaceDefs() {
  return (
    <svg className="absolute size-0" aria-hidden>
      <radialGradient id="place-glow">
        <stop stopColor="#fff" stopOpacity="0.4" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </svg>
  );
}

/** One plot of the street. Its lights are on while it is active. */
export function Place({ name, active, paused }: { name: PlaceName; active: boolean; paused: boolean }) {
  const Building = PLACES[name];
  return (
    <span
      aria-hidden
      data-active={active}
      data-paused={paused}
      className="place relative block w-full text-ink select-none"
      style={{ aspectRatio: WIDTH / HEIGHT }}
    >
      <span className="place-halo absolute inset-x-[-10%] top-[8%] bottom-0" />
      <PixelField
        kind="ripple"
        running={active && !paused}
        className="absolute inset-x-[4%] h-auto w-[92%]"
        style={{ top: `${(100 * (-TOP - PLOT * 0.92)) / HEIGHT}%`, aspectRatio: 2 * COS }}
      />
      <svg viewBox={VIEW} className="absolute inset-0 size-full overflow-visible">
        <polygon points={flat(PLOT)} fill="none" stroke={LINE} strokeDasharray="3 4" />
        {/* Light from the windows falls on the ground in front. */}
        <ellipse cy="34" rx="128" ry="54" fill="url(#place-glow)" className="place-pool" />
        <Building />
      </svg>
    </span>
  );
}
