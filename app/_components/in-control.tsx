"use client";

import { type ComponentProps, useState } from "react";
import { CornerMark } from "./corner-mark";
import { DotDisplay } from "./dot-display";
import { DotIcon } from "./dot-icon";
import { RollText } from "./roll-text";

type Refund = {
  item: string;
  price: number;
  picture: ComponentProps<typeof DotDisplay>["picture"];
};

// Sample data, cheapest first, so a higher limit hands the AI one more product at a time.
const REFUNDS: Refund[] = [
  { item: "Phone", price: 45, picture: "phone" },
  { item: "Lamp", price: 80, picture: "lamp" },
  { item: "Headphones", price: 120, picture: "headphones" },
  { item: "Chair", price: 260, picture: "chair" },
];

const LIMITS = [
  { label: "Nothing", max: 0 },
  { label: "Up to $100", max: 100 },
  { label: "Up to $200", max: 200 },
  { label: "Any amount", max: Infinity },
];

const action =
  "flex h-11 items-center justify-center rounded-full border text-[15px] tracking-[-0.03em] max-lg:w-[104px] lg:h-[52px] lg:text-base";

/** Visitors choose how much the AI may refund alone, and see which refunds still need their yes. */
export function InControl() {
  const [limit, setLimit] = useState(100);
  const [approved, setApproved] = useState<string[]>([]);
  const byAi = REFUNDS.filter(({ price }) => price <= limit).length;

  return (
    <section
      aria-labelledby="in-control-title"
      className="relative border-t border-line font-medium tracking-[-0.02em]"
    >
      <CornerMark className="-top-[9px] -left-[9px]" />
      <CornerMark className="-top-[9px] -right-[9px]" />

      <div className="flex flex-col gap-8 px-5 pt-12 pb-8 lg:px-6 lg:pt-16 lg:pb-10 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="flex items-center gap-3 text-[15px] text-muted">
            You stay in control
            <span className="rounded-full border border-line px-2.5 py-0.5 text-[13px]">
              Concept
            </span>
          </p>
          <h2
            id="in-control-title"
            className="mt-4 text-[clamp(1.75rem,1.1rem+3vw,3.75rem)] leading-[1.1] tracking-[-0.055em]"
          >
            <span className="block">AI does the small jobs.</span>{" "}
            <span className="block text-muted">You approve the rest.</span>
          </h2>
        </div>

        <div>
          <p id="refund-limit" className="text-[17px] tracking-[-0.03em]">
            How much can AI refund on its own?
          </p>
          <div
            role="group"
            aria-labelledby="refund-limit"
            className="mt-4 grid grid-cols-2 gap-2 sm:flex"
          >
            {LIMITS.map(({ label, max }) => (
              <button
                key={label}
                type="button"
                aria-pressed={max === limit}
                onClick={() => {
                  setLimit(max);
                  setApproved([]);
                }}
                className={`h-11 rounded-full border px-5 text-[15px] tracking-[-0.03em] transition-colors ${
                  max === limit
                    ? "border-ink bg-control text-ink"
                    : "border-line text-muted hover:border-mark hover:text-ink"
                }`}
              >
                <RollText>{label}</RollText>
              </button>
            ))}
          </div>
          <p role="status" className="sr-only">
            AI refunds {byAi}. You approve {REFUNDS.length - byAi}.
          </p>
        </div>
      </div>

      <ul aria-label="Refunds" className="grid border-t border-line lg:grid-cols-4">
        {REFUNDS.map(({ item, price, picture }) => {
          const alone = price <= limit;
          const yes = approved.includes(item);
          return (
            <li
              key={item}
              className={`flex items-center gap-3 border-line p-5 sm:gap-4 transition-colors duration-300 not-last:border-b lg:flex-col lg:items-stretch lg:gap-0 lg:px-6 lg:py-7 lg:not-last:border-r lg:not-last:border-b-0 ${
                alone ? "" : "bg-control"
              }`}
            >
              <DotDisplay
                picture={picture}
                className="size-12 max-[359px]:size-7 sm:size-14 lg:order-1 lg:mx-auto lg:my-9 lg:size-[118px]"
              />
              <p className="flex-1 text-[17px] leading-snug tracking-[-0.03em] lg:flex lg:justify-between lg:text-xl">
                <span className="block">{item}</span>
                <span className="block text-muted">${price}</span>
              </p>
              {alone ? (
                <p
                  className={`${action} gap-1.5 border-transparent whitespace-nowrap text-ink-dim lg:order-2`}
                >
                  <DotIcon glyph="check" className="size-3" />
                  AI refunds it
                </p>
              ) : (
                <button
                  type="button"
                  aria-pressed={yes}
                  aria-label={`Approve ${item} refund`}
                  onClick={() =>
                    setApproved(yes ? approved.filter((other) => other !== item) : [...approved, item])
                  }
                  className={`${action} transition-colors lg:order-2 ${
                    yes ? "border-mark hover:bg-line" : "border-ink bg-ink text-page hover:bg-ink-dim"
                  }`}
                >
                  <RollText>{yes ? "Approved" : "Approve"}</RollText>
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <p className="border-t border-line px-5 py-6 text-[17px] tracking-[-0.03em] text-muted lg:px-6">
        Change this or pause the AI any time.
      </p>
    </section>
  );
}
