"use client";

import { type ComponentProps, useState } from "react";
import { CornerMark } from "./corner-mark";
import { DotDisplay } from "./dot-display";
import { RollText } from "./roll-text";

type Decision = "yes" | "no";
type Example = {
  business: string;
  picture: ComponentProps<typeof DotDisplay>["picture"];
  job: string;
  question: string;
  result: Record<Decision, string>;
};

// One everyday decision for each group of clients we serve. All of it is sample data.
const EXAMPLES: Example[] = [
  {
    business: "Finance",
    picture: "invoice",
    job: "Checks invoices",
    question: "This invoice is $140 too high. Pay it?",
    result: { yes: "Payment approved", no: "Sent back" },
  },
  {
    business: "Online stores",
    picture: "parcel",
    job: "Handles returns",
    question: "This return is 5 days late. Refund it?",
    result: { yes: "Refund sent", no: "Customer told why" },
  },
  {
    business: "Bookings",
    picture: "calendar",
    job: "Answers enquiries",
    question: "New client wants Friday at 5. Book it?",
    result: { yes: "Booked and confirmed", no: "New time offered" },
  },
  {
    business: "Marketing",
    picture: "image",
    job: "Drafts posts",
    question: "Friday’s post is ready. Publish it?",
    result: { yes: "Post scheduled", no: "Back for changes" },
  },
  {
    business: "SaaS",
    picture: "person",
    job: "Helps your users",
    question: "A user wants 50 more credits. Add them?",
    result: { yes: "Credits added", no: "User told why" },
  },
];

const BUTTONS: { value: Decision; label: string }[] = [
  { value: "yes", label: "Approve" },
  { value: "no", label: "Decline" },
];

const side =
  "flex items-center gap-5 p-5 md:flex-col md:gap-0 md:px-4 md:py-9 md:text-center";
const step = "text-[15px] tracking-[-0.02em] text-muted";
const art = "size-16 md:my-7 md:size-[118px]";
const caption = "text-[17px] leading-snug tracking-[-0.03em] max-md:mt-0.5";

/** Visitors pick their kind of business and make one decision the app would ask them for. */
export function ControlPanel() {
  const [current, setCurrent] = useState(0);
  const [decision, setDecision] = useState<Decision | null>(null);
  const example = EXAMPLES[current];

  return (
    <section
      // The booking bar has left by the time a link scrolls down to here.
      id="control-panel"
      aria-labelledby="control-panel-title"
      tabIndex={-1}
      className="relative scroll-mt-[calc(-1*var(--bar-height))] border-t border-line bg-panel font-medium outline-none"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="flex flex-col items-center border-b border-line px-4 py-10 text-center md:py-12">
        <p className={`flex items-center gap-3 ${step}`}>
          Control Panel
          <span className="rounded-full border border-line px-2.5 py-0.5 text-[13px]">Concept</span>
        </p>
        <h2
          id="control-panel-title"
          className="mt-4 text-[clamp(1.875rem,1.3rem+2.4vw,3.25rem)] leading-[1.12] tracking-[-0.05em] text-balance"
        >
          Try it on your business
        </h2>
        <div
          role="group"
          aria-label="Your kind of business"
          className="mt-7 flex flex-wrap justify-center gap-2"
        >
          {EXAMPLES.map((option, index) => (
            <button
              key={option.business}
              type="button"
              aria-pressed={index === current}
              onClick={() => {
                setCurrent(index);
                setDecision(null);
              }}
              className={`h-11 rounded-full border px-5 text-[15px] tracking-[-0.03em] transition-colors ${
                index === current
                  ? "border-ink bg-control text-ink"
                  : "border-line text-muted hover:border-mark hover:text-ink"
              }`}
            >
              <RollText>{option.business}</RollText>
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr_2fr_1fr]">
        <div className={side}>
          <DotDisplay picture={example.picture} scanning={!decision} className={`md:order-1 ${art}`} />
          <div className="md:contents">
            <p className={step}>AI does the work</p>
            <p className={`md:order-2 ${caption}`}>{example.job}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between border-line px-5 py-9 text-center max-md:gap-6 max-md:border-y md:border-x">
          <h3 className={step}>You decide</h3>
          <p
            key={current}
            className="reveal-block flex min-h-[2.3em] max-w-[12em] items-center text-[clamp(1.75rem,1.2rem+1.8vw,2.5rem)] leading-[1.15] tracking-[-0.05em] text-balance"
          >
            {example.question}
          </p>
          <div className="grid w-full max-w-[380px] grid-cols-2 gap-3">
            {BUTTONS.map((button) => (
              <button
                key={button.value}
                type="button"
                aria-pressed={decision === button.value}
                onClick={() => setDecision(button.value)}
                className={`h-[52px] rounded-full border tracking-[-0.03em] transition-colors ${
                  decision === button.value
                    ? "border-ink bg-ink text-page"
                    : "border-mark bg-control hover:bg-line"
                }`}
              >
                <RollText>{button.label}</RollText>
              </button>
            ))}
          </div>
        </div>

        <div className={side}>
          <DotDisplay picture={decision ?? "question"} className={`md:order-1 ${art}`} />
          <div className="md:contents">
            <p className={step}>The app finishes it</p>
            <p role="status" className={`md:order-2 ${caption}`}>
              {decision ? example.result[decision] : "Waiting for you"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
