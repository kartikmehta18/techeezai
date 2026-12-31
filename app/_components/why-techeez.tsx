"use client";

import Link from "next/link";
import { useMotionPaused, useReducedMotion } from "../_lib/motion";
import { BOOKING_URL } from "../_lib/site";
import { CornerMark } from "./corner-mark";
import { DotIcon } from "./dot-icon";
import { MotionButton } from "./motion-button";
import { PixelSign } from "./pixel-sign";
import { RollText } from "./roll-text";

// `often` describes what is common in the market, never a named company.
const QUESTIONS = [
  {
    question: "Who is in control?",
    often: "The agency. You ask them for every change.",
    ours: "You are.",
    detail: "Set the rules, approve steps, pause the AI.",
  },
  {
    question: "What will I get?",
    often: "Several tools joined together.",
    ours: "One app.",
    detail: "Coded for the way you work.",
  },
  {
    question: "What will it cost?",
    often: "An estimate that can grow.",
    ours: "One fixed price.",
    detail: "In writing, before we start.",
  },
  {
    question: "When will I see it?",
    often: "Near the end.",
    ours: "Every week.",
    detail: "A working version you can try.",
  },
  {
    question: "What happens after launch?",
    often: "You call when something breaks.",
    ours: "We keep watching.",
    detail: "You get a clear report each month.",
  },
  {
    question: "Can I try your work?",
    often: "Slides and screenshots.",
    ours: "Yes, right now.",
    detail: "Visualeez is ours, and it is live.",
  },
];

const columns = "lg:grid lg:grid-cols-[3fr_3fr_4fr]";

/** Six questions to ask any agency. Our answers run down one lit column. */
export function WhyTecheez() {
  const paused = useMotionPaused();
  const reduced = useReducedMotion();

  return (
    <section
      id="why-techeez"
      aria-labelledby="why-techeez-title"
      tabIndex={-1}
      className="relative scroll-mt-[calc(-1*var(--bar-height))] outline-none border-t border-line font-medium tracking-[-0.02em]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="relative">
        {/* The edge of the lit column: bright at the sign, fading on the way down. */}
        <span
          aria-hidden
          className="absolute inset-y-0 left-[60%] z-10 w-px bg-linear-to-b from-ink via-mark to-line max-lg:hidden"
        />
        <span
          aria-hidden
          className="absolute inset-y-0 right-[40%] w-40 bg-linear-to-l from-white/5 to-transparent max-lg:hidden"
        />

        <div className="lg:grid lg:grid-cols-[6fr_4fr]">
          <div className="px-5 pt-12 pb-10 lg:px-6 lg:pt-16 lg:pb-16">
            <p className="text-[15px] text-muted">Why Techeez</p>
            <h2
              id="why-techeez-title"
              className="mt-4 text-[clamp(1.75rem,1.1rem+3vw,3.75rem)] leading-[1.1] tracking-[-0.055em]"
            >
              <span className="block">Ask any agency</span>{" "}
              <span className="block">these six questions.</span>{" "}
              <span className="block text-muted">Here are our answers.</span>
            </h2>
          </div>
          <div className="relative min-h-[234px] overflow-clip border-line bg-panel max-lg:border-t">
            <PixelSign running={!paused && !reduced} />
            <MotionButton />
          </div>
        </div>

        <div
          aria-hidden
          className={`hidden border-t border-line text-[15px] text-muted ${columns}`}
        >
          <p className="px-6 py-4">The question</p>
          <p className="px-6 py-4">What often happens</p>
          <p className="bg-panel px-8 py-4 text-ink">With Techeez</p>
        </div>

        <ul>
          {QUESTIONS.map(({ question, often, ours, detail }) => (
            <li key={question} className={`group border-t border-line ${columns}`}>
              <h3 className="px-5 pt-6 text-xl tracking-[-0.04em] lg:px-6 lg:py-7 lg:text-[22px]">
                {question}
              </h3>
              <p className="px-5 pt-2 pb-5 text-[17px] leading-normal tracking-[-0.03em] text-muted lg:px-6 lg:py-7">
                <span className="lg:sr-only">Often: </span>
                {often}
              </p>
              <p className="flex gap-4 bg-panel px-5 py-5 text-[17px] leading-normal tracking-[-0.03em] text-muted transition-colors duration-300 group-hover:bg-control max-lg:border-t max-lg:border-dashed max-lg:border-line lg:px-8 lg:py-7">
                <DotIcon glyph="check" className="mt-1.5 size-4 text-ink" />
                <span>
                  <span className="sr-only">With Techeez: </span>
                  <span className="text-ink max-lg:block">{ours}</span> {detail}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-5 border-t border-line px-5 py-6 md:flex-row md:items-center md:justify-between lg:px-6">
        <p className="text-[17px] tracking-[-0.03em] text-muted">
          <span className="text-ink">Have a seventh question?</span> Ask us on a free call.
        </p>
        <Link
          href={BOOKING_URL}
          className="flex h-[52px] shrink-0 items-center justify-center rounded-full bg-ink px-6 tracking-[-0.03em] text-page transition-colors hover:bg-ink-dim"
        >
          <RollText>Book a free process review</RollText>
        </Link>
      </div>
    </section>
  );
}
