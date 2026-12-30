"use client";

import { toggleMotion, useMotionPaused } from "../_lib/motion";
import { DotIcon } from "./dot-icon";

/** Pauses all background motion. Sits in the corner of its nearest positioned parent. */
export function MotionButton() {
  const paused = useMotionPaused();

  return (
    <button
      type="button"
      onClick={toggleMotion}
      aria-label={paused ? "Play background motion" : "Pause background motion"}
      className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full border border-line bg-control text-ink transition-colors hover:bg-line motion-reduce:hidden"
    >
      <DotIcon glyph={paused ? "play" : "pause"} className="size-3" />
    </button>
  );
}
