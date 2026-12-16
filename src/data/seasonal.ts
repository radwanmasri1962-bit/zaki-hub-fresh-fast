/**
 * Seasonal homepage greeting. Edit the wording here, or set `enabled` to false
 * to take the section off the homepage after the season without touching layout.
 */
export const seasonalGreeting = {
  enabled: true,
  heading: "Season’s Greetings",
  tagline: "Good Food. Great Company. Beautiful Memories.",
  message: "Celebrate the holidays with Zaki. Let us bring authentic Mediterranean flavors to your festive gatherings.",
  cta: { label: "Explore Holiday Catering", to: "/catering" },
  signOff: "From our family to yours.",
  announcement: {
    heading: "Here for You Throughout the Holidays",
    intro: "Our Worthington (Linworth) location will be open on:",
    // Days only: the owner has not supplied holiday opening hours.
    days: [
      ["Christmas Eve", "Christmas Day"],
      ["New Year’s Eve", "New Year’s Day"],
    ],
  },
} as const;

export type HolidayStamp = { id: string; title: string; dates: string; icon: "tree" | "star"; tilt: number };

/** Worthington (Linworth) holiday opening stamps: shown in the greeting and on that location's photo only. */
export const holidayStamps: readonly HolidayStamp[] = [
  { id: "christmas", title: "OPEN CHRISTMAS", dates: "December 24 & 25", icon: "tree", tilt: -8 },
  { id: "new-year", title: "OPEN NEW YEAR", dates: "December 31 & January 1", icon: "star", tilt: 7 },
];
export const holidayStampsLocationId = "worthington";
