import { createServerFn } from "@tanstack/react-start";
import type { TruckSchedule } from "./truck-schedule";
import { loadTruckSchedule } from "./truck-schedule.server";

/** Public read of Zaki's public truck stops from StreetFoodFinder. */
export const getTruckSchedule = createServerFn({ method: "GET" }).handler(async (): Promise<TruckSchedule> => loadTruckSchedule(new Date()));
