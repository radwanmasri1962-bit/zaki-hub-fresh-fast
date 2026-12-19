/**
 * Zaki's StreetFoodFinder profile is the only source of truck stops: nothing here is ever written by hand.
 * The website's hosting is refused by StreetFoodFinder (429), so the database reads the widget every 30 minutes
 * and the page shows that stored copy; the widget address is repeated in the database's request_truck_schedule().
 */
export const truckScheduleSource = {
  profileUrl: "https://streetfoodfinder.com/ZakiGrill",
  /** StreetFoodFinder's own website widget for this profile. It lists public events only, up to 30 days ahead. */
  widgetUrl: "https://streetfoodfinder.com/embed/ZakiGrill/calendar/horizontal?d=30",
  timeZone: "America/New_York",
};

/** `ends` is the closing time in minutes after midnight in Columbus, present only when the hours could be read. */
export type TruckStop = { id: string; date: string; name: string; address: string; hours: string; ends?: number };
/**
 * ok false means no trustworthy schedule is available, which is never the same as a day with no stops.
 * `stale` means the latest refreshes failed and the stops are the last copy read successfully, at `updatedLabel`.
 */
export type TruckSchedule = { ok: true; today: string; stops: TruckStop[]; updatedLabel: string; stale: boolean } | { ok: false };
/** The stored copy of StreetFoodFinder's widget page: the last one read successfully and when. */
export type ScheduleSnapshot = { html: string | null; fetchedAt: string | null };

/** The copy is refreshed every 30 minutes; one older than this has missed refreshes and is labelled as such. */
export const scheduleStaleAfterMinutes = 90;
/** A copy older than this is no longer trusted, and the page shows its unavailability notice instead. */
export const scheduleExpiresAfterHours = 48;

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

const hoursPattern = /^(\d{1,2}(?::\d{2})?)\s*(am|pm)\s*-\s*(\d{1,2}(?::\d{2})?)\s*(am|pm)$/i;
const minutesOf = (clock: string, meridiem: string) => {
  const [h = "0", min = "0"] = clock.split(":");
  return (Number(h) % 12 + (meridiem.toLowerCase() === "pm" ? 12 : 0)) * 60 + Number(min);
};
/** Closing time of "11am-3:30pm" in minutes after midnight; undefined when unreadable or when the stop runs past midnight. */
export function closingMinutes(raw: string) {
  const m = hoursPattern.exec(raw.trim());
  if (!m?.[1] || !m[2] || !m[3] || !m[4]) return undefined;
  const end = minutesOf(m[3], m[4]);
  return end > minutesOf(m[1], m[2]) ? end : undefined;
}

/** "11am-3:30pm" becomes "11 a.m.–3:30 p.m."; anything else is shown as StreetFoodFinder wrote it. */
export function formatHours(raw: string) {
  const m = hoursPattern.exec(raw.trim());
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
      const rawHours = text(/cal_content"[^>]*>([\s\S]*?)<\/td>/.exec(event)?.[1] ?? "");
      const ends = closingMinutes(rawHours);
      stops.push({ id: /#(\d+)"/.exec(event)?.[1] ?? `${date}-${i}`, date, name, address, hours: formatHours(rawHours), ...(ends === undefined ? {} : { ends }) });
    });
  }
  return stops.filter((s) => s.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}

const columbusParts = (at: Date, options: Intl.DateTimeFormatOptions) =>
  Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: truckScheduleSource.timeZone, ...options }).formatToParts(at).map((p) => [p.type, p.value]));

/** "Saturday, December 19 at 3:35 p.m." in Columbus time. */
export function formatUpdated(at: Date) {
  const p = columbusParts(at, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
  return `${p["weekday"]}, ${p["month"]} ${p["day"]} at ${p["hour"]}:${p["minute"]} ${p["dayPeriod"]?.toLowerCase().startsWith("a") ? "a.m." : "p.m."}`;
}

/**
 * Turns the stored copy into what the page shows. Past days and today's stops that have already closed are left out,
 * so nothing expired is shown however old the copy is; a missing, unreadable or too-old copy is ok: false.
 */
export function scheduleFromSnapshot(snapshot: ScheduleSnapshot | null, now: Date): TruckSchedule {
  if (!snapshot?.html || !snapshot.fetchedAt) return { ok: false };
  const fetched = new Date(snapshot.fetchedAt);
  const ageMinutes = (now.getTime() - fetched.getTime()) / 60000;
  if (!(ageMinutes < scheduleExpiresAfterHours * 60)) return { ok: false };
  try {
    const today = columbusDate(now);
    const clock = columbusParts(now, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const nowMinutes = Number(clock["hour"]) * 60 + Number(clock["minute"]);
    const stops = parseSchedule(snapshot.html, today).filter((s) => s.date > today || s.ends === undefined || s.ends > nowMinutes);
    return { ok: true, today, stops, updatedLabel: formatUpdated(fetched), stale: ageMinutes > scheduleStaleAfterMinutes };
  } catch (e) {
    console.error("The stored StreetFoodFinder schedule could not be read", e);
    return { ok: false };
  }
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
