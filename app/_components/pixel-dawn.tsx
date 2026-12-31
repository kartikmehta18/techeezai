"use client";

import { useEffect, useRef } from "react";
import { hash } from "../_lib/hash";
import { startPixelWall } from "../_lib/pixel-wall";

// Distances are in pixels of the wall, times in seconds.
const RISE_SECONDS = 2.2;
const WAVE = { every: 4, speed: 13, width: 3, reach: 44 };

/** Light over a curved horizon. It rises once when first seen; its brightest point follows the pointer. */
export function PixelDawn({ running }: { running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef({ time: 0, sun: 0.5, pointer: null as number | null });

  useEffect(() => {
    const canvas = ref.current;
    const section = canvas?.closest("section");
    if (!canvas || !section) return;
    const now = scene.current;

    const draw = ({ width, height, data }: ImageData, passed: number) => {
      now.time += passed;
      const { time } = now;
      const risen = running ? 1 - (1 - Math.min(1, time / RISE_SECONDS)) ** 3 : 1;
      const goal = now.pointer ?? 0.5 + Math.sin(time * 0.3) * 0.08;
      now.sun += (goal - now.sun) * Math.min(1, passed * 3);

      const radius = Math.max(width * 1.05, 120);
      const middle = height * (0.72 + (1 - risen) * 0.3) + radius;
      const wide = Math.max(width * 0.27, 26);
      const wave = (time % WAVE.every) * WAVE.speed;
      const waveFade = Math.max(0, 1 - wave / WAVE.reach) * risen;

      for (let x = 0; x < width; x++) {
        const across = x - width / 2;
        const spread = Math.exp(-(((x - now.sun * width) / wide) ** 2)) * risen;
        for (let y = 0; y < height; y++) {
          const down = y - middle;
          // Above the horizon this is positive, below it negative.
          const high = Math.sqrt(across * across + down * down) - radius;
          const roll = hash(x, y);
          // Each pixel changes its mind at its own moment.
          const mood = hash(x + Math.floor(time * 0.5 + roll * 9) * 31, y);
          const twinkle = mood > 0.96 ? 0.3 : mood > 0.84 ? 0.1 : 0;

          let light: number;
          if (high >= 0) {
            const near = Math.exp(-high / 5);
            const air = near * 0.85 + Math.exp(-high / 20) * 0.46;
            light = 0.035 + air * spread * (0.4 + roll * 0.8) + near * 0.1;
            light += twinkle * Math.exp(-high / 30);
            const off = Math.abs(high - wave);
            if (off < 8) {
              light += Math.exp(-((off / WAVE.width) ** 2)) * waveFade * spread * roll * 0.7;
            }
            if (high < 1.6) light += 0.12 + spread;
          } else {
            const edge = Math.exp(high / 2.5);
            light = 0.045 + edge * spread * 0.7 + Math.exp(high / 14) * spread * 0.26 * roll;
            light += twinkle * 0.45 * Math.exp(high / 40);
          }

          const at = (y * width + x) * 4;
          data[at] = data[at + 1] = data[at + 2] = light * 250;
        }
      }
    };

    const stop = startPixelWall(canvas, { running, draw });
    if (!running) return stop;

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = section.getBoundingClientRect();
      now.pointer = (event.clientX - box.left) / box.width;
    };
    const release = () => {
      now.pointer = null;
    };
    section.addEventListener("pointermove", follow);
    section.addEventListener("pointerleave", release);
    return () => {
      stop?.();
      release();
      section.removeEventListener("pointermove", follow);
      section.removeEventListener("pointerleave", release);
    };
  }, [running]);

  return (
    <canvas ref={ref} aria-hidden className="pixel-wall pixel-wall-fine absolute top-0 left-0 max-w-none" />
  );
}
