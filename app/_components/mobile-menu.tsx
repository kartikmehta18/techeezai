"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { BOOKING_URL, NAV_ITEMS } from "../_lib/site";
import { ActionLink } from "./action-link";
import { DotIcon } from "./dot-icon";
import { RollText } from "./roll-text";

const MENU_ID = "site-menu";

export function MobileMenu() {
  const menu = useRef<HTMLElement>(null);

  const pathname = usePathname();

  // The header stays on screen between pages, so close the menu when the page changes.
  useLayoutEffect(() => {
    const element = menu.current;
    return () => element?.hidePopover();
  }, [pathname]);

  return (
    <div className="group md:hidden">
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-label="Menu"
        className="grid size-11 place-items-center"
      >
        <DotIcon glyph="menu" className="group-has-[:popover-open]:hidden" />
        <DotIcon glyph="close" className="hidden group-has-[:popover-open]:block" />
      </button>

      <nav
        ref={menu}
        id={MENU_ID}
        popover="auto"
        aria-label="Main"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) event.currentTarget.hidePopover();
        }}
        className="inset-x-4 top-[calc(4rem+var(--bar-shown))] bottom-auto max-h-[calc(100dvh-5rem-var(--bar-shown))] w-auto overscroll-contain border border-line bg-panel text-ink sm:inset-x-5"
      >
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.label} className="border-b border-line">
              <ActionLink
                href={item.href}
                className="flex h-14 w-full items-center px-5 text-lg font-medium tracking-[-0.03em] focus-visible:-outline-offset-4"
              >
                {item.label}
              </ActionLink>
            </li>
          ))}
        </ul>
        <div className="p-4">
          <ActionLink
            href={BOOKING_URL}
            className="flex h-[52px] w-full items-center justify-center rounded-full bg-ink font-medium tracking-[-0.03em] text-page"
          >
            <RollText>Book a free process review</RollText>
          </ActionLink>
        </div>
      </nav>
    </div>
  );
}
