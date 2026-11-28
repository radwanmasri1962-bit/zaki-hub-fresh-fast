import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { cateringDispatch } from "./catering-delivery";
import { verifyAndMeasure } from "./catering-address.server";

const schema = z.object({
  street: z.string().trim().min(3).max(120),
  unit: z.string().trim().max(60),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().regex(/^[A-Za-z]{2}$/),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/),
});

/** Called only when the customer presses Verify Address; returns verified one-way driving miles from the dispatch location. */
export const verifyDeliveryAddress = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    const address = `${data.street}, ${data.city}, ${data.state} ${data.zip}`;
    return verifyAndMeasure(address, `${cateringDispatch.street}, ${cateringDispatch.cityStateZip}`);
  });
