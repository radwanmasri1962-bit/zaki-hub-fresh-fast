import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { refreshTruckSchedule } from "../../truck-schedule.server";

export const refreshTruckScheduleWorkflow = createWorkflow({
  id: "refresh-truck-schedule",
  version: "v1",
  description: "Keeps the Find Our Trucks page up to date with Zaki's public StreetFoodFinder schedule.",
}).handler(async (ctx) => {
  return await ctx.step("read-streetfoodfinder", () => refreshTruckSchedule(), {
    timeout: 90000,
    meta: {
      title: "Refresh truck schedule",
      description: `Reads Zaki's public schedule from StreetFoodFinder and saves it for the Find Our Trucks page.
- Reads only Zaki's own public events, up to 30 days ahead.
- Replaces the saved schedule only when StreetFoodFinder returns a real schedule.
- Keeps the last good schedule when StreetFoodFinder cannot be reached, and reports the run as failed.
- Never contacts StreetFoodFinder more than once every 10 minutes.`,
    },
  });
});
