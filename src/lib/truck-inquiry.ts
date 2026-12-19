import { z } from "zod";

/** The food truck booking form, checked the same way in the browser and on the server. */
export const truckInquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  company: z.string().trim().max(120).default(""),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(30),
  eventDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Event date is required"),
  eventTime: z.string().trim().regex(/^(\d{2}:\d{2})?$/, "Enter a valid time").default(""),
  address: z.string().trim().max(200).default(""),
  guests: z.string().trim().max(10).default(""),
  eventType: z.string().trim().max(80).default(""),
  notes: z.string().trim().max(1000).default(""),
});
export type TruckInquiry = z.infer<typeof truckInquirySchema>;

export const truckInquiryConfirmation = {
  title: "Thank you for choosing Zaki!",
  body: "Your food truck inquiry has been received. Our team will contact you shortly to discuss your event.",
};

export type SubmitTruckInquiryResult = { ok: true; emailed: boolean } | { ok: false; error: string };
