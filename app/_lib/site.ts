type NavItem = { label: string; href?: string };

// An item without an href opens the "Not open yet" note instead of a 404.
// Add its href here once the section or page exists.
export const NAV_ITEMS: NavItem[] = [
  { label: "Services" },
  { label: "Control Panel", href: "#control-panel" },
  { label: "SaaS" },
  { label: "How it works" },
];

// The slim bar at the very top. Update it when the month passes.
export const BOOKING_NOTICE = { link: "Now booking", rest: "builds for January 2027" };

// Our own live product, linked from the pill above the headline.
export const VISUALEEZ_URL = "https://visualeez.com";

// Set this to the booking page or calendar link to switch on every booking button.
export const BOOKING_URL: string | undefined = undefined;
