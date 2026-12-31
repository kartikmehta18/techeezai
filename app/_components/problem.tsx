"use client";

import { type ComponentProps, useState } from "react";
import { BOOKING_URL } from "../_lib/site";
import { ActionLink } from "./action-link";
import { CornerMark } from "./corner-mark";
import { DotDisplay } from "./dot-display";
import { RollText } from "./roll-text";

type Way = "today" | "app";
type Day = {
  picture: ComponentProps<typeof DotDisplay>["picture"];
  text: string;
  tag?: string;
  kind: "work" | "waiting" | "free";
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const FREE: Day = { picture: "blank", text: "Free", kind: "free" };

// An example, not client data. The minutes under `today` add up to the 20 in its summary.
const WAYS: Record<Way, { label: string; week: Day[]; total: string; summary: string }> = {
  today: {
    label: "Today",
    week: [
      { picture: "envelope", text: "Someone opens the invoice", tag: "5 min", kind: "work" },
      { picture: "clock", text: "It sits in the inbox", tag: "Waiting", kind: "waiting" },
      { picture: "sheet", text: "Someone types it into a sheet", tag: "5 min", kind: "work" },
      { picture: "clock", text: "It waits for approval", tag: "Waiting", kind: "waiting" },
      { picture: "yes", text: "Someone chases it. Paid.", tag: "10 min", kind: "work" },
    ],
    total: "5 days",
    summary: "20 minutes of work. The rest is waiting.",
  },
  app: {
    label: "With your app",
    week: [
      { picture: "yes", text: "AI checks it. You approve. Paid.", tag: "Done", kind: "work" },
      FREE,
      FREE,
      FREE,
      FREE,
    ],
    total: "1 day",
    summary: "You approve. The app does the rest.",
  },
};

/** One small job across a working week, as it goes today and as it goes with an app. */
export function Problem() {
  const [way, setWay] = useState<Way>("today");
  const { week, total, summary } = WAYS[way];

  return (
    <section
      aria-labelledby="problem-title"
      className="relative border-t border-line font-medium tracking-[-0.02em]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="flex flex-col gap-8 px-5 pt-12 pb-8 lg:flex-row lg:items-end lg:justify-between lg:px-6 lg:pt-16 lg:pb-10">
        <div>
          <p className="text-[15px] text-muted">The problem</p>
          <h2
            id="problem-title"
            className="mt-4 text-[clamp(1.875rem,1.2rem+3vw,3.75rem)] leading-[1.1] tracking-[-0.055em]"
          >
            <span className="block">Small jobs take days.</span>{" "}
            <span className="block text-muted">Most of that is waiting.</span>
          </h2>
        </div>

        <div className="lg:text-right">
          <p id="problem-example" className="text-[15px]">
            Example: paying one invoice
          </p>
          <div
            role="group"
            aria-labelledby="problem-example"
            className="relative mt-3 grid grid-cols-2 rounded-full border border-line bg-panel p-1 sm:w-[320px]"
          >
            <span
              aria-hidden
              className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-300 motion-reduce:transition-none ${
                way === "app" ? "translate-x-full" : ""
              }`}
            />
            {(Object.keys(WAYS) as Way[]).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === way}
                onClick={() => setWay(option)}
                className={`relative h-11 rounded-full px-4 text-[15px] tracking-[-0.03em] transition-colors duration-300 ${
                  option === way ? "text-page" : "text-muted hover:text-ink"
                }`}
              >
                <RollText>{WAYS[option].label}</RollText>
              </button>
            ))}
          </div>
        </div>
      </div>

      <ol className="grid border-y border-line lg:grid-cols-5">
        {week.map(({ picture, text, tag, kind }, index) => (
          <li
            key={DAYS[index]}
            className={`grid grid-cols-[auto_1fr] items-center gap-x-5 border-line p-5 not-last:border-b lg:flex lg:flex-col lg:items-stretch lg:not-last:border-r lg:not-last:border-b-0 lg:px-6 ${
              kind === "waiting" ? "hatch" : ""
            }`}
          >
            <p className="flex min-h-7 items-center justify-between gap-2 text-[15px] text-muted max-lg:col-start-2">
              <span className="bg-page">{DAYS[index]}</span>
              {tag && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[13px] whitespace-nowrap ${
                    kind === "waiting" ? "border-line bg-page" : "border-mark bg-control text-ink"
                  }`}
                >
                  {tag}
                </span>
              )}
            </p>
            <DotDisplay
              picture={picture}
              className={`size-16 transition-colors duration-300 max-lg:row-span-2 max-lg:row-start-1 lg:mx-auto lg:my-8 lg:size-[104px] ${
                kind === "waiting" ? "text-muted" : ""
              }`}
            />
            <p
              className={`text-[17px] leading-snug tracking-[-0.03em] text-balance max-lg:col-start-2 max-lg:mt-1 lg:min-h-[2lh] ${
                kind === "work" ? "" : "text-muted"
              }`}
            >
              {/* Its own background keeps the waiting stripes from crossing the words. */}
              <span className="bg-page box-decoration-clone">{text}</span>
            </p>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-6 bg-panel px-5 py-7 md:flex-row md:items-center md:justify-between lg:px-6">
        <p role="status" className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-[2rem] leading-tight tracking-[-0.05em]">{total}</span>{" "}
          <span className="text-[17px] text-muted">{summary}</span>
        </p>
        <ActionLink
          href={BOOKING_URL}
          className="flex h-[52px] shrink-0 items-center justify-center rounded-full border border-mark bg-control px-6 tracking-[-0.03em] transition-colors hover:bg-line"
        >
          <RollText>Show us your slow job</RollText>
        </ActionLink>
      </div>
    </section>
  );
}
