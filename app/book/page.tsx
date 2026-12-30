import type { Metadata } from "next";
import { BookingCalendar } from "../_components/booking-calendar";
import { CornerMark } from "../_components/corner-mark";
import { ReviewIntro } from "../_components/review-intro";
import { CAL_LINK } from "../_lib/site";

export const metadata: Metadata = {
  title: "Book a free process review | Techeez",
  description:
    "Pick a time for a free 30-minute video call. Show us the job that slows you down and leave with a plan.",
};

export default function BookPage() {
  return (
    <>
      <ReviewIntro />

      <section
        id="pick-a-time"
        aria-labelledby="pick-a-time-title"
        tabIndex={-1}
        className="relative scroll-mt-[calc(-1*var(--bar-height))] border-t border-line bg-panel font-medium outline-none"
      >
        <CornerMark className="-top-[9px] -left-[9px]" />
        <CornerMark className="-top-[9px] -right-[9px]" />

        <h2
          id="pick-a-time-title"
          className="px-4 pt-10 pb-6 text-center text-[clamp(1.875rem,1.3rem+2.4vw,3.25rem)] leading-[1.12] tracking-[-0.05em]"
        >
          Pick a time
        </h2>
        <BookingCalendar />
        <p className="px-5 pt-4 pb-8 text-center text-[15px] tracking-[-0.02em] text-muted">
          Calendar not working?{" "}
          <a
            href={`https://cal.com/${CAL_LINK}`}
            target="_blank"
            rel="noopener"
            className="text-ink underline decoration-mark underline-offset-4 transition-colors hover:decoration-ink"
          >
            Open it on Cal.com<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </section>
    </>
  );
}
