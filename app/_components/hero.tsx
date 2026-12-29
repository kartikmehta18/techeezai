"use client";

import type { CSSProperties } from "react";
import { toggleMotion, useMotionPaused } from "../_lib/motion";
import { BOOKING_URL } from "../_lib/site";
import { ActionLink } from "./action-link";
import { Announcement } from "./announcement";
import { DotField } from "./dot-field";
import { DotIcon } from "./dot-icon";
import { RollText } from "./roll-text";
import { RotatingWord } from "./rotating-word";

// The first line of the headline rotates through these; each must read well before LINES.
const OFFERS = ["AI", "AI agents", "SaaS", "Custom-built apps", "Automation"];
const LINES = ["for your routine work.", "You stay in control."];

function delay(seconds: number) {
  return { "--delay": `${seconds.toFixed(2)}s` } as CSSProperties;
}

/** Fills the first screen: its height is the window minus the header. */
export function Hero() {
  const paused = useMotionPaused();

  return (
    <section className="relative flex min-h-[calc(100svh-var(--header-height))] flex-col items-center justify-center px-4 py-10 text-center">
      <DotField paused={paused} />

      <div data-dots-clear className="relative flex w-full max-w-fit flex-col items-center">
        <div className="reveal-block">
          <Announcement paused={paused} />
        </div>
        <h1 className="mt-8 text-[clamp(1.75rem,min(9vw,1.4rem+4vw,10.5svh),5.25rem)] leading-[1.08] font-medium tracking-[-0.055em]">
          <span className="sr-only">
            AI, AI agents, SaaS, automation and custom-built apps for your routine work. You stay in
            control.
          </span>
          <span aria-hidden>
            <span className="reveal">
              <RotatingWord words={OFFERS} paused={paused} />
            </span>
            {LINES.map((line, row) => (
              <span key={line} className="block">
                {line.split(" ").map((word, index) => (
                  <span key={index}>
                    <span className="reveal" style={delay(0.15 + row * 0.25 + index * 0.05)}>
                      {word}
                    </span>{" "}
                  </span>
                ))}
              </span>
            ))}
          </span>
        </h1>
        <p
          className="reveal-block mt-6 max-w-[29rem] text-[17px] leading-[1.55] font-medium tracking-[-0.03em] text-balance text-muted sm:text-lg"
          style={delay(0.65)}
        >
          Tell us the job that slows you down. We build the app that does it, then keep it running for
          you.
        </p>
        <div
          className="reveal-block mt-9 flex flex-col gap-3 font-medium tracking-[-0.03em] max-sm:w-full sm:flex-row"
          style={delay(0.8)}
        >
          <ActionLink
            href={BOOKING_URL}
            className="flex h-[52px] items-center justify-center rounded-full bg-ink px-6 text-page transition-colors hover:bg-ink-dim"
          >
            <RollText>Book a free process review</RollText>
          </ActionLink>
          <a
            href="#control-panel"
            className="flex h-[52px] items-center justify-center gap-3 rounded-full border border-line bg-control px-6 transition-colors hover:bg-line"
          >
            <RollText>Try an example</RollText>
            <DotIcon glyph="down" className="size-3" />
          </a>
        </div>
      </div>

      <button
        type="button"
        onClick={toggleMotion}
        aria-label={paused ? "Play background motion" : "Pause background motion"}
        className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full border border-line bg-control text-ink transition-colors hover:bg-line motion-reduce:hidden"
      >
        <DotIcon glyph={paused ? "play" : "pause"} className="size-3" />
      </button>
    </section>
  );
}
