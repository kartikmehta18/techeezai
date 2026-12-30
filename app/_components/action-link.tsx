import Link from "next/link";
import type { ReactNode } from "react";
import { RollText } from "./roll-text";

const NOTE_ID = "not-open-yet";

type Props = { href?: string; className?: string; children: ReactNode };

/** A link when its destination exists; until then, a button that says it is not open yet. */
export function ActionLink({ href, className, children }: Props) {
  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" popoverTarget={NOTE_ID} className={className}>
      {children}
    </button>
  );
}

/** Rendered once, in the layout; every ActionLink without an href opens it. */
export function NotOpenNote() {
  return (
    <dialog
      id={NOTE_ID}
      popover="auto"
      aria-labelledby="not-open-yet-title"
      aria-describedby="not-open-yet-text"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[400px] border border-mark bg-panel p-7 text-ink shadow-[0_0_80px_40px_#000]"
    >
      <h2 id="not-open-yet-title" className="text-xl font-medium tracking-[-0.04em]">
        Not open yet
      </h2>
      <p id="not-open-yet-text" className="mt-3 leading-[1.55] tracking-[-0.02em] text-muted">
        We&apos;re still building this part of the Techeez website. It will open here soon.
      </p>
      <button
        type="button"
        popoverTarget={NOTE_ID}
        popoverTargetAction="hide"
        className="mt-6 h-11 rounded-full bg-control px-5 text-[15px] font-medium transition-colors hover:bg-line"
      >
        <RollText>Close</RollText>
      </button>
    </dialog>
  );
}
