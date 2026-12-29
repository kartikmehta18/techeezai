"use client";

import { useState } from "react";
import { CornerMark } from "./corner-mark";
import { DotDisplay } from "./dot-display";
import { RollText } from "./roll-text";

type Decision = "yes" | "no";

const OPTIONS: { value: Decision; label: string; result: string }[] = [
  { value: "yes", label: "Approve", result: "Payment approved" },
  { value: "no", label: "Decline", result: "Sent back" },
];

const side =
  "flex items-center gap-5 p-5 text-[17px] tracking-[-0.03em] md:flex-col md:justify-center md:gap-6 md:py-10 md:text-center";
const art = "size-16 md:size-[118px]";

/** One sample decision, shown as a story: AI checks, you decide, it is done. */
export function ControlPanel() {
  const [decision, setDecision] = useState<Decision | null>(null);
  const result = OPTIONS.find((option) => option.value === decision)?.result;

  return (
    <section
      id="control-panel"
      aria-labelledby="control-panel-title"
      tabIndex={-1}
      className="relative grid border-t border-line bg-panel font-medium outline-none md:grid-cols-[1fr_2fr_1fr]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className={side}>
        <DotDisplay picture="invoice" scanning={!decision} className={art} />
        <p>AI checks the invoice</p>
      </div>

      <div className="flex flex-col items-center justify-center border-line px-5 py-10 text-center max-md:border-y md:border-x">
        <div className="flex items-center gap-3 text-[15px] tracking-[-0.02em] text-muted">
          <h2 id="control-panel-title">Control Panel</h2>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-[13px]">Concept</span>
        </div>
        <p className="mt-5 text-[clamp(1.75rem,1.2rem+1.8vw,2.5rem)] leading-[1.12] tracking-[-0.05em] text-balance">
          This invoice is $140 too high. Pay it?
        </p>
        <div className="mt-7 grid w-full max-w-[380px] grid-cols-2 gap-3">
          {OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={decision === option.value}
              onClick={() => setDecision(option.value)}
              className={`h-[52px] rounded-full border tracking-[-0.03em] transition-colors ${
                decision === option.value
                  ? "border-ink bg-ink text-page"
                  : "border-mark bg-control hover:bg-line"
              }`}
            >
              <RollText>{option.label}</RollText>
            </button>
          ))}
        </div>
      </div>

      <div className={side}>
        <DotDisplay picture={decision ?? "question"} className={art} />
        <p role="status">{result ?? "Waits for you"}</p>
      </div>
    </section>
  );
}
