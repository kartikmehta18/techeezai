"use client";

import { useEffect, useRef } from "react";
import { hash } from "../_lib/hash";
import { startPixelWall } from "../_lib/pixel-wall";

// Our "T". Each dot of it is a block of 3 x 3 pixels, with one dark pixel between blocks.
const LETTER = ["xxxxx", "..x..", "..x..", "..x..", "..x.."];
const LETTER_SIZE = LETTER.length * 4 - 1;

// A ring of light leaves the letter every few seconds; distances are in pixels of the wall.
const RING = { every: 3.6, speed: 13, width: 2.4, reach: 34 };

/** A wall of pixels with our letter lit in the middle. When it stops, it keeps its last picture. */
export function PixelSign({ running }: { running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const seconds = useRef(1.4);

  useEffect(() => {
    if (!ref.current) return;

    const draw = ({ width, height, data }: ImageData, passed: number) => {
      seconds.current += passed;
      const time = seconds.current;
      const left = Math.round((width - LETTER_SIZE) / 2);
      const top = Math.round((height - LETTER_SIZE) / 2);
      const ring = (time % RING.every) * RING.speed;
      const fade = Math.max(0, 1 - ring / RING.reach);

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const [u, v] = [x - left, y - top];
          const inLetter = u % 4 !== 3 && v % 4 !== 3 && LETTER[v >> 2]?.[u >> 2] === "x";
          let light = 1;
          if (!inLetter) {
            const far = Math.hypot(x - width / 2, y - height / 2);
            const roll = hash(x, y);
            // Each pixel changes its mind at its own moment.
            const mood = hash(x + Math.floor(time * 0.5 + roll * 9) * 31, y);
            const twinkle = mood > 0.9 ? 0.3 : mood > 0.7 ? 0.12 : 0;
            const glow = Math.exp(-far / 11) * 0.3 * (0.4 + roll);
            const wave = Math.exp(-(((far - ring) / RING.width) ** 2)) * fade * (0.25 + roll * 0.75);
            light = Math.min(1, 0.07 + twinkle * Math.exp(-far / 30) + glow + wave * 0.8);
          }
          const at = (y * width + x) * 4;
          data[at] = data[at + 1] = data[at + 2] = light * 250;
        }
      }
    };

    return startPixelWall(ref.current, { running, draw });
  }, [running]);

  return <canvas ref={ref} aria-hidden className="pixel-wall absolute top-0 left-0 max-w-none" />;
}
