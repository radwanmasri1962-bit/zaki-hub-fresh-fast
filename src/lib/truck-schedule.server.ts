import { columbusDate, parseSchedule, truckScheduleSource, type TruckSchedule } from "./truck-schedule";

/** Reads the live schedule from StreetFoodFinder on every request, so changes there appear here without any edit. */
export async function loadTruckSchedule(now: Date): Promise<TruckSchedule> {
  try {
    const res = await fetch(truckScheduleSource.widgetUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ZakiGrillWebsite/1.0; +https://eatzakigrill.com)", Accept: "text/html" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) { console.error(`StreetFoodFinder schedule request failed [${res.status}]: ${(await res.text()).slice(0, 300)}`); return { ok: false }; }
    const today = columbusDate(now);
    return { ok: true, today, stops: parseSchedule(await res.text(), today) };
  } catch (e) {
    console.error("StreetFoodFinder schedule could not be read", e);
    return { ok: false };
  }
}
