"use client";

import Link from "next/link";
import { useMotionPaused, useReducedMotion } from "../_lib/motion";
import { BOOKING_URL } from "../_lib/site";
import { CornerMark } from "./corner-mark";
import { MotionButton } from "./motion-button";
import { PixelDawn } from "./pixel-dawn";
import { RollText } from "./roll-text";

/** The last thing on the home page: one line, one button, and a new day behind them. */
export function FinalCall() {
  const paused = useMotionPaused();
  const reduced = useReducedMotion();

  return (
    <section
      aria-labelledby="final-call-title"
      className="relative border-t border-line font-medium tracking-[-0.02em]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="relative flex min-h-[560px] flex-col items-center overflow-clip px-5 pt-20 text-center sm:min-h-[680px] lg:min-h-[760px] lg:pt-28">
        <PixelDawn running={!paused && !reduced} />
        {/* Keeps the wall dark behind the words. */}
        <div aria-hidden className="final-shade absolute inset-0" />

        <h2
          id="final-call-title"
          className="relative text-[clamp(2.125rem,1.1rem+4.4vw,5.25rem)] leading-[1.08] tracking-[-0.055em]"
        >
          <span className="block">Show us the job</span>{" "}
          <span className="block text-muted">that slows you down.</span>
        </h2>
        <p className="relative mt-6 text-[17px] leading-[1.55] tracking-[-0.03em] text-muted sm:text-lg">
          <span className="block">A free 30-minute video call.</span> You leave with a plan.
        </p>
        <Link
          href={BOOKING_URL}
          className="relative mt-9 flex h-[52px] items-center justify-center rounded-full bg-ink px-6 tracking-[-0.03em] text-page transition-colors hover:bg-ink-dim"
        >
          <RollText>Book a free process review</RollText>
        </Link>

        <MotionButton />
      </div>
    </section>
  );
}
