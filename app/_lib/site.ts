type NavItem = { label: string; href?: string };

// An item without an href opens the "Not open yet" note instead of a 404.
// Add its href here once the section or page exists.
export const NAV_ITEMS: NavItem[] = [
  { label: "Services" },
  { label: "Control Panel", href: "/#control-panel" },
  { label: "SaaS" },
  { label: "How it works" },
];

// The slim bar at the very top.
export const BOOKING_NOTICE = { link: "Uplift your productivity", rest: "from 2027" };

// Our own live product, linked from the pill above the headline.
export const VISUALEEZ_URL = "https://visualeez.com";

// Every booking button and the slim bar at the top open this page.
export const BOOKING_URL = "/book";

// The Cal.com event shown on the booking page.
export const CAL_LINK = "workseezcrm-uqox53/30min";
