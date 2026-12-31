"use client";

import { type RefObject, useEffect, useRef } from "react";
import { hash } from "../_lib/hash";

// The distance between pixels; `.pixel-wall` in globals.css cuts the gaps to the same size.
const STEP = 9;
// How far the light reaches, and the small copy of the picture its colours come from.
const REACH = 50;
const [COLUMNS, ROWS] = [80, 45];
// How many spots to look at, going inwards from an edge.
const DEPTH = [0, 3, 6, 9];
const DARK = 18;
// Reading the video is slow, so it happens rarely and the colours glide from one reading to the next.
const READ_MS = 220;
const FRAME_MS = 1000 / 20;

// One pixel near the video: its place in the wall, the spots it looks at, its strength,
// and the colour it has now and is moving towards.
type Cell = { at: number; spots: number[]; light: number; now: number[]; next: number[] };

type Props = { video: RefObject<HTMLVideoElement | null>; poster: string; running: boolean };

/** A wall of pixels behind a video. Those near its edges take the colours of the picture. */
export function PixelLight({ video, poster, running }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const wall = canvas?.parentElement;
    const player = video.current;
    const ctx = canvas?.getContext("2d");
    const small = document.createElement("canvas");
    small.width = COLUMNS;
    small.height = ROWS;
    const smallCtx = small.getContext("2d", { willReadFrequently: true });
    if (!canvas || !wall || !player || !ctx || !smallCtx) return;

    const still = new Image();
    let cells: Cell[] = [];
    let picture: ImageData | null = null;

    // The canvas has one dot per pixel of the wall and is enlarged by CSS, which keeps it cheap.
    const measure = () => {
      const box = wall.getBoundingClientRect();
      const screen = player.getBoundingClientRect();
      const [left, top] = [screen.left - box.left, screen.top - box.top];
      const [right, bottom] = [left + screen.width, top + screen.height];
      const width = Math.max(1, Math.ceil(box.width / STEP));
      const height = Math.max(1, Math.ceil(box.height / STEP));
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width * STEP}px`;
      canvas.style.height = `${height * STEP}px`;
      picture = ctx.createImageData(width, height);
      cells = [];

      for (let j = 0; j < height; j++) {
        for (let i = 0; i < width; i++) {
          const at = (j * width + i) * 4;
          picture.data.set([DARK, DARK, DARK, 255], at);
          const [x, y] = [(i + 0.5) * STEP, (j + 0.5) * STEP];
          const nearX = Math.min(Math.max(x, left), right);
          const nearY = Math.min(Math.max(y, top), bottom);
          const far = Math.hypot(x - nearX, y - nearY);
          if (far === 0) continue;

          const u = Math.round(((nearX - left) / screen.width) * (COLUMNS - 1));
          const v = Math.round(((nearY - top) / screen.height) * (ROWS - 1));
          const spots = DEPTH.map((k) => {
            const column = nearX === left ? u + k : nearX === right ? u - k : u;
            const row = nearY === top ? v + k : nearY === bottom ? v - k : v;
            return (row * COLUMNS + column) * 4;
          });
          cells.push({
            at,
            spots,
            light: Math.exp(-far / REACH) * (0.3 + hash(i, j) * 0.7),
            now: [DARK, DARK, DARK],
            next: [DARK, DARK, DARK],
          });
        }
      }
    };

    const read = (source: CanvasImageSource) => {
      smallCtx.drawImage(source, 0, 0, COLUMNS, ROWS);
      const { data } = smallCtx.getImageData(0, 0, COLUMNS, ROWS);

      for (const { spots, light, next } of cells) {
        // The brightest spot just inside the nearest edge.
        let [r, g, b] = [0, 0, 0];
        for (const spot of spots) {
          if (data[spot] + data[spot + 1] + data[spot + 2] > r + g + b) {
            r = data[spot];
            g = data[spot + 1];
            b = data[spot + 2];
          }
        }
        // Less grey and more light, so dark parts of the picture still give off a clear colour.
        const grey = Math.min(r, g, b) * 0.6;
        const strength = (light * 255) / Math.max(70, Math.max(r, g, b) - grey);
        next[0] = DARK + (r - grey) * strength;
        next[1] = DARK + (g - grey) * strength;
        next[2] = DARK + (b - grey) * strength;
      }
    };

    // Moves every pixel part of the way to its next colour; 1 goes there at once.
    const paint = (part: number) => {
      if (!picture) return;
      for (const { at, now, next } of cells) {
        for (let c = 0; c < 3; c++) {
          now[c] += (next[c] - now[c]) * part;
          picture.data[at + c] = now[c];
        }
      }
      ctx.putImageData(picture, 0, 0);
    };

    let busy = false;
    let stopped = false;
    const look = async (part: number) => {
      if (player.readyState < 2) {
        if (still.complete && still.width) read(still);
        paint(1);
        return;
      }
      if (busy) return;
      busy = true;
      try {
        // The browser shrinks the frame in the background, so scrolling stays smooth.
        const frame = await createImageBitmap(player, { resizeWidth: COLUMNS, resizeHeight: ROWS });
        if (!stopped) {
          read(frame);
          paint(part);
        }
        frame.close();
      } catch {
        // The video was between two frames; the next round looks again.
      }
      busy = false;
    };

    const refresh = () => void look(1);
    still.onload = refresh;
    still.src = poster;
    player.addEventListener("seeked", refresh);
    const resize = new ResizeObserver(() => {
      measure();
      refresh();
    });
    resize.observe(wall);

    let frame = 0;
    let last = 0;
    let lastRead = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 2) return;
      last = now;
      paint(0.25);
      if (now - lastRead < READ_MS) return;
      lastRead = now;
      void look(0);
    };
    if (running) frame = requestAnimationFrame(tick);

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      still.onload = null;
      player.removeEventListener("seeked", refresh);
    };
  }, [video, poster, running]);

  return <canvas ref={ref} aria-hidden className="pixel-wall absolute top-0 left-0 max-w-none" />;
}
