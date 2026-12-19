/** Zaki's StreetFoodFinder profile is the only source of truck stops: nothing here is ever written by hand. */
export const truckScheduleSource = {
  profileUrl: "https://streetfoodfinder.com/ZakiGrill",
  /** StreetFoodFinder's own website widget for this profile. It lists public events only, up to 30 days ahead. */
  widgetUrl: "https://streetfoodfinder.com/embed/ZakiGrill/calendar/horizontal?d=30",
  timeZone: "America/New_York",
};

export type TruckStop = { id: string; date: string; name: string; address: string; hours: string };
/** ok false means the schedule could not be read, which is never the same as a day with no stops. */
export type TruckSchedule = { ok: true; today: string; stops: TruckStop[] } | { ok: false };

/** Today's date in Columbus, as YYYY-MM-DD. */
export function columbusDate(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: truckScheduleSource.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const text = (html: string) =>
  html.replace(/<[^>]*>/g, " ")
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (whole, code: string) =>
      code.startsWith("#x") || code.startsWith("#X") ? String.fromCodePoint(parseInt(code.slice(2), 16))
        : code.startsWith("#") ? String.fromCodePoint(Number(code.slice(1)))
        : entities[code.toLowerCase()] ?? whole)
    .replace(/\s+/g, " ").trim();

/** The widget gives month and day only; the year is the one that puts the date nearest to today. */
function resolveDate(month: number, day: number, today: string) {
  const year = Number(today.slice(0, 4)), thisMonth = Number(today.slice(5, 7));
  const y = thisMonth - month >= 6 ? year + 1 : month - thisMonth >= 6 ? year - 1 : year;
  return `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** "11am-3:30pm" becomes "11 a.m.–3:30 p.m."; anything else is shown as StreetFoodFinder wrote it. */
export function formatHours(raw: string) {
  const m = /^(\d{1,2}(?::\d{2})?)\s*(am|pm)\s*-\s*(\d{1,2}(?::\d{2})?)\s*(am|pm)$/i.exec(raw.trim());
  const part = (meridiem: string | undefined) => (meridiem?.toLowerCase() === "am" ? "a.m." : "p.m.");
  return m ? `${m[1]} ${part(m[2])}\u2013${m[3]} ${part(m[4])}` : raw.trim();
}

/**
 * Reads the stops out of StreetFoodFinder's widget page. Throws when the page is not the schedule (for example a
 * block or error page), so a failed read is never mistaken for an empty schedule. Past days are left out.
 */
export function parseSchedule(html: string, today: string): TruckStop[] {
  if (!html.includes("calendar-bar-holder")) throw new Error("The page is not the StreetFoodFinder schedule widget.");
  const days = html.split('class="calendar-location-day"').slice(1);
  if (!days.length) throw new Error("The StreetFoodFinder schedule widget lists no days.");
  const stops: TruckStop[] = [];
  for (const dayHtml of days) {
    const [head = "", ...events] = dayHtml.split('class="calendar-day-time');
    const m = /\((\d{1,2})\/(\d{1,2})\)/.exec(head);
    if (!m) throw new Error("A day in the StreetFoodFinder schedule has no date.");
    const date = resolveDate(Number(m[1]), Number(m[2]), today);
    events.forEach((event, i) => {
      const name = text(/calendar-event-name"[^>]*>([\s\S]*?)<\/b>/.exec(event)?.[1] ?? "");
      if (!name) return;
      const address = (/calendar-address"[^>]*>([\s\S]*?)<\/a>/.exec(event)?.[1] ?? "").split(/<br\s*\/?>/i).map(text).filter(Boolean).join(", ");
      stops.push({
        id: /#(\d+)"/.exec(event)?.[1] ?? `${date}-${i}`, date, name, address,
        hours: formatHours(text(/cal_content"[^>]*>([\s\S]*?)<\/td>/.exec(event)?.[1] ?? "")),
      });
    });
  }
  return stops.filter((s) => s.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}

const asDate = (date: string) => new Date(`${date}T12:00:00Z`);
/** "Saturday, December 19" */
export const formatStopDay = (date: string) => asDate(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
/** "December 2026" from a YYYY-MM month key. */
export const formatMonth = (month: string) => asDate(`${month}-01`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** Stops after today, grouped by month in date order. Today's stops have their own section. */
export function upcomingByMonth(stops: TruckStop[], today: string) {
  const months: { month: string; stops: TruckStop[] }[] = [];
  for (const stop of stops) {
    if (stop.date <= today) continue;
    const month = stop.date.slice(0, 7), last = months[months.length - 1];
    if (last?.month === month) last.stops.push(stop); else months.push({ month, stops: [stop] });
  }
  return months;
}
