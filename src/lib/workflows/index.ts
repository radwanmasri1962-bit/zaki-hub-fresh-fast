import { defineSchedule, every, registerWorkflows } from "@lovable.dev/workflows-sdk";
import { refreshTruckScheduleWorkflow } from "./refresh-truck-schedule";

const refreshTruckScheduleEvery30Minutes = defineSchedule({
  id: "refresh-truck-schedule-every-30-minutes",
  workflow: refreshTruckScheduleWorkflow,
  cadence: every({ minutes: 30 }),
  timeZone: "America/New_York",
  input: {},
  overlapPolicy: "skip",
});

export default registerWorkflows({ workflows: [refreshTruckScheduleWorkflow], triggers: [refreshTruckScheduleEvery30Minutes] });
