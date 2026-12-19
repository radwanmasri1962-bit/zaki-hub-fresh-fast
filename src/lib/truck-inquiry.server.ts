import { quotationLogoPng } from "./catering-quotation-assets";
import { quotationEmailConfig } from "./catering-quotation-emails";
import { sendEmail, type Attachment } from "./catering-quote.server";
import type { SubmitTruckInquiryResult, TruckInquiry } from "./truck-inquiry";
import { truckInquiryEmails } from "./truck-inquiry-emails";

type Input = { requestId: string; trap: string; inquiry: TruckInquiry };

/** Sends the team email and the customer acknowledgment; an email Resend already accepted is never sent again. */
async function deliver(id: string, inquiry: TruckInquiry, status: string): Promise<string> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) { console.error(`Food truck inquiry ${id}: RESEND_API_KEY is not configured.`); return status === "pending" ? "failed" : status; }
  const logo: Attachment[] = [{ filename: "zaki-logo.png", content: quotationLogoPng.replace(/^data:[^,]*,/, ""), content_id: quotationEmailConfig.logoCid }];
  const emails = truckInquiryEmails(inquiry);
  const [customer, internal] = await Promise.all([
    status === "customer_sent" || sendEmail(apiKey, emails.customer, logo, `food-truck-inquiry-${id}-customer`),
    status === "internal_sent" || sendEmail(apiKey, emails.internal, logo, `food-truck-inquiry-${id}-internal`),
  ]);
  return customer && internal ? "emailed" : customer ? "customer_sent" : internal ? "internal_sent" : "failed";
}

/** Saves the inquiry once per request, then emails it. A repeated request only sends the emails still missing. */
export async function submitTruckInquiry({ requestId, trap, inquiry }: Input): Promise<SubmitTruckInquiryResult> {
  if (trap) return { ok: true, emailed: true }; // filled only by bots: nothing saved or sent

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const table = () => supabaseAdmin.from("food_truck_inquiries");
  const send = async (id: string, saved: TruckInquiry, status: string): Promise<SubmitTruckInquiryResult> => {
    const next = await deliver(id, saved, status).catch((e) => { console.error("Food truck inquiry email failed", e); return status === "pending" ? "failed" : status; });
    await table().update({ email_status: next }).eq("id", id);
    return { ok: true, emailed: next === "emailed" };
  };
  const findExisting = async () => (await table().select("*").eq("request_id", requestId).maybeSingle()).data;
  const again = (row: NonNullable<Awaited<ReturnType<typeof findExisting>>>) =>
    row.email_status === "emailed" ? { ok: true as const, emailed: true } : send(row.id, {
      name: row.customer_name, company: row.customer_company, email: row.customer_email, phone: row.customer_phone,
      eventDate: row.event_date, eventTime: row.event_time, address: row.event_address, guests: row.guests, eventType: row.event_type, notes: row.notes,
    }, row.email_status);

  const existing = await findExisting();
  if (existing) return again(existing);

  const { data, error } = await table().insert({
    request_id: requestId, customer_name: inquiry.name, customer_company: inquiry.company, customer_email: inquiry.email, customer_phone: inquiry.phone,
    event_date: inquiry.eventDate, event_time: inquiry.eventTime, event_address: inquiry.address, guests: inquiry.guests, event_type: inquiry.eventType,
    notes: inquiry.notes, email_status: "pending",
  }).select("id").single();
  if (data) return send(data.id, inquiry, "pending");
  if (error?.code === "23505") { const raced = await findExisting(); if (raced) return again(raced); }
  console.error("Saving food truck inquiry failed", error);
  return { ok: false, error: "We couldn't save your inquiry. Please try again." };
}
