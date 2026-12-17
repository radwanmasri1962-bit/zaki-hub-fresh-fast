import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { quoteRequestSchema, referencePattern } from "./catering-quote";
import { submitQuotation } from "./catering-quote.server";

const schema = z.object({
  requestId: z.string().uuid(),
  reference: z.string().regex(referencePattern),
  createdAt: z.string().datetime(),
  trap: z.string().max(200),
  request: quoteRequestSchema,
});

/** Runs only when the customer presses Submit Catering Inquiry. The food subtotal is recalculated on the server from the approved menu. */
export const sendCateringQuotation = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => submitQuotation(data));
