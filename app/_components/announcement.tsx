import { VISUALEEZ_URL } from "../_lib/site";
import { DotIcon } from "./dot-icon";

const TEXT = "Meet Visualeez, our AI infographic maker";

/** The "New" pill above the headline. It opens Visualeez in a new tab. */
export function Announcement({ paused }: { paused: boolean }) {
  return (
    <a
      href={VISUALEEZ_URL}
      target="_blank"
      rel="noopener"
      className="group flex w-fit items-center gap-3 rounded-full border border-line bg-panel p-1 text-sm font-medium tracking-[-0.02em] transition-colors hover:border-mark"
    >
      <span className="flex h-9 items-center rounded-full bg-control px-4">New</span>
      {paused ? (
        <span>{TEXT}</span>
      ) : (
        <span className="ticker">
          <span className="ticker-track">
            <span>{TEXT}</span>
            <span aria-hidden>{TEXT}</span>
          </span>
        </span>
      )}
      <span className="sr-only">(opens in a new tab)</span>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-control transition-colors group-hover:bg-ink group-hover:text-page">
        <DotIcon glyph="right" className="size-3" />
      </span>
    </a>
  );
}
