import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { truckInquirySchema } from "./truck-inquiry";
import { submitTruckInquiry } from "./truck-inquiry.server";

const schema = z.object({ requestId: z.string().uuid(), trap: z.string().max(200), inquiry: truckInquirySchema });

/** Runs only when a visitor presses Request a Food Truck. */
export const sendTruckInquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => submitTruckInquiry(data));
