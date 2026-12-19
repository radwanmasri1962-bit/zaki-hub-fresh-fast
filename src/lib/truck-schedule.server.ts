import { scheduleFromSnapshot, type TruckSchedule } from "./truck-schedule";

const SOURCE = "streetfoodfinder";
const admin = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;

/** Shows the copy of the StreetFoodFinder schedule kept in the database; this never contacts StreetFoodFinder itself. */
export async function loadTruckSchedule(now: Date): Promise<TruckSchedule> {
  try {
    const { data, error } = await (await admin()).from("truck_schedule_snapshots").select("html, fetched_at").eq("source", SOURCE).maybeSingle();
    if (error) { console.error(`Stored truck schedule could not be loaded: ${error.message}`); return { ok: false }; }
    return scheduleFromSnapshot(data ? { html: data.html, fetchedAt: data.fetched_at } : null, now);
  } catch (e) {
    console.error("Stored truck schedule could not be loaded", e);
    return { ok: false };
  }
}

type Outcome = { pending: boolean; ok: boolean; status: number | null };
const outcome = (json: unknown): Outcome => {
  const o = json !== null && typeof json === "object" ? (json as Record<string, unknown>) : {};
  return { pending: o["pending"] === true, ok: o["ok"] === true, status: typeof o["status"] === "number" ? o["status"] : null };
};

/**
 * Asks the database to read StreetFoodFinder's widget and waits for the answer. The database makes the request because
 * StreetFoodFinder refuses the website's hosting; it keeps the previous copy when a read fails and reads at most once
 * every 10 minutes. Throws when the read did not produce a schedule, so a failed refresh is visible in the run.
 */
export async function refreshTruckSchedule(): Promise<{ status: number }> {
  const db = await admin();
  const started = await db.rpc("request_truck_schedule");
  if (started.error) throw new Error(`Truck schedule read could not be started: ${started.error.message}`);
  for (let attempt = 0; attempt < 25; attempt++) {
    const collected = await db.rpc("collect_truck_schedule");
    if (collected.error) throw new Error(`Truck schedule answer could not be stored: ${collected.error.message}`);
    const result = outcome(collected.data);
    if (!result.pending) {
      if (!result.ok || result.status === null) throw new Error(`StreetFoodFinder did not return the schedule [${result.status ?? "no answer"}]; the last good copy is kept.`);
      return { status: result.status };
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error("StreetFoodFinder did not answer in time; the last good copy is kept.");
}
