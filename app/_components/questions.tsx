"use client";

import Link from "next/link";
import { type ComponentProps, useState } from "react";
import { BOOKING_URL } from "../_lib/site";
import { CornerMark } from "./corner-mark";
import { DotDisplay } from "./dot-display";
import { DotIcon } from "./dot-icon";

type Question = {
  picture: ComponentProps<typeof DotDisplay>["picture"];
  question: string;
  /** The answer in a few words, then the rest of it. */
  short: string;
  more: string;
};

// Still to answer once the owner decides: who owns the code, and what clients pay after launch.
const QUESTIONS: Question[] = [
  {
    picture: "coin",
    question: "What does it cost?",
    short: "It depends on the job.",
    more: "After a free review, you get one fixed price in writing. We start only when you say yes.",
  },
  {
    picture: "calendar",
    question: "How long does it take?",
    short: "You see progress every week.",
    more: "The total time depends on the job. Each week you get a working version to try.",
  },
  {
    picture: "shield",
    question: "What if the AI makes a mistake?",
    short: "Risky steps wait for you.",
    more: "You choose what the AI can do alone. It keeps a record, so you can see what it did and why.",
  },
  {
    picture: "plug",
    question: "Will it work with our tools?",
    short: "Usually, yes.",
    more: "Tell us what you use today. We check it before we give you a price.",
  },
  {
    picture: "lock",
    question: "What happens to our data?",
    short: "You decide who can see it.",
    more: "You can also export it at any time.",
  },
  {
    picture: "chat",
    question: "Do I need to know about AI?",
    short: "No.",
    more: "Tell us about the slow job in your own words. We do the technical part.",
  },
  {
    picture: "scales",
    question: "What if it is not worth it?",
    short: "We will tell you.",
    more: "If a simple tool or a small change is enough, you will hear that on the free call.",
  },
];

/** Common questions. Opening one turns the dot board to a matching picture. */
export function Questions() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="questions-title"
      className="relative border-t border-line font-medium tracking-[-0.02em] lg:grid lg:grid-cols-2"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="flex flex-col px-5 pt-12 pb-8 lg:px-6 lg:pt-16 lg:pb-10">
        <p className="text-[15px] text-muted">Questions</p>
        <h2
          id="questions-title"
          className="mt-4 text-[clamp(1.875rem,1.2rem+3vw,3.75rem)] leading-[1.1] tracking-[-0.055em]"
        >
          <span className="block">Good questions.</span>{" "}
          <span className="block text-muted">Short answers.</span>
        </h2>
        <div className="question-board my-auto grid place-items-center py-10 max-lg:hidden">
          <DotDisplay
            picture={open === null ? "question" : QUESTIONS[open].picture}
            className="size-[300px] xl:size-[340px]"
          />
        </div>
        <p className="mt-5 text-[17px] tracking-[-0.03em] text-muted lg:mt-0">
          Something else?{" "}
          <Link
            href={BOOKING_URL}
            className="text-ink underline decoration-mark underline-offset-4 transition-colors hover:decoration-ink"
          >
            Ask us on a free call
          </Link>
        </p>
      </div>

      <div className="border-line max-lg:border-t lg:border-l">
        {QUESTIONS.map(({ picture, question, short, more }, index) => (
          // The shared name lets the browser keep only one of them open.
          <details
            key={question}
            name="questions"
            open={index === 0}
            onToggle={({ currentTarget }) => {
              const isOpen = currentTarget.open;
              setOpen((now) => (isOpen ? index : now === index ? null : now));
            }}
            className="question group border-line transition-colors duration-300 not-first:border-t open:bg-panel"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 px-5 py-5 -outline-offset-2 [&::-webkit-details-marker]:hidden lg:px-8 lg:py-6">
              <h3 className="text-xl leading-snug tracking-[-0.04em] text-muted transition-colors duration-300 group-open:text-ink group-hover:text-ink lg:text-2xl">
                {question}
              </h3>
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-control transition duration-300 group-open:rotate-45 group-open:border-mark motion-reduce:transition-none">
                <DotIcon glyph="plus" className="size-3.5" />
              </span>
            </summary>
            <div className="flex items-start gap-5 px-5 pb-7 lg:px-8 lg:pb-8">
              <DotDisplay picture={picture} className="mt-1 size-14 lg:hidden" />
              <p className="max-w-[27em] text-[17px] leading-relaxed tracking-[-0.03em] text-muted lg:text-lg lg:leading-relaxed">
                <span className="text-ink">{short}</span> {more}
              </p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
