import { notifyOwner } from "@lovable.dev/email-js";
import { warmingKit } from "@/data/catering";
import { locations } from "@/data/locations";
import { verifyAndMeasure } from "./catering-address.server";
import { cateringDispatch } from "./catering-delivery";
import {
  computeQuote, deliveryText, formatEventDate, formatEventTime, money, newQuotationReference, quoteBlockers, serviceLabels,
  type Quote, type QuoteRequest,
} from "./catering-quote";

export type SubmitQuotationResult =
  | { ok: true; reference: string; notified: boolean }
  | { ok: false; errors: string[] };

type Input = { requestId: string; reference: string; trap: string; request: QuoteRequest };

const addressLine = (r: QuoteRequest) => `${r.address.street}${r.address.unit ? `, ${r.address.unit}` : ""}, ${r.address.city}, ${r.address.state} ${r.address.zip}`;

function summaryText(reference: string, r: QuoteRequest, q: Quote) {
  const pickup = locations.find((l) => l.id === r.pickupLocation);
  const rows = [
    `Quotation reference: ${reference}`, "Status: Pending confirmation", "",
    "CUSTOMER", `Name: ${r.customer.name}`, `Company: ${r.customer.company || "-"}`, `Email: ${r.customer.email}`, `Telephone: ${r.customer.phone}`, "",
    "EVENT", `Date: ${formatEventDate(r.eventDate)}`, `Time: ${formatEventTime(r.eventTime)}`, `Guests: ${r.guests}`,
    `Service: ${r.service ? serviceLabels[r.service] : "-"}`,
    ...(r.service === "pickup" ? [`Pickup location: ${pickup?.name ?? "-"}`] : [`Address: ${addressLine(r)}`]),
    ...(r.instructions ? [`Delivery instructions: ${r.instructions}`] : []),
    ...(r.serviceRequirements ? [`Service requirements: ${r.serviceRequirements}`] : []),
    `Warming kits: ${r.warmingKits > 0 ? r.warmingKits : "None"}`,
    `Complimentary disposables: ${r.disposables === "yes" ? "Yes" : "No"}`,
    `Allergies / special requests: ${r.notes || "None"}`, "",
    "ORDER",
    ...q.lines.map((l) => `${l.quantity} x ${l.name} (${l.variation}, ${l.portion}) @ ${money(l.unitPrice)} = ${money(l.total)}`), "",
    "SUMMARY", `Food subtotal: ${money(q.food)}`,
    ...(q.equipment > 0 ? [`${warmingKit.name} (${r.warmingKits}): ${money(q.equipment)}`] : []),
    ...(q.delivery ? [`Delivery: ${deliveryText(q.delivery)}${q.delivery.kind === "delivery" && q.delivery.status !== "pending" ? ` (${q.delivery.miles} mi)` : ""}`] : []),
    ...(q.gratuity > 0 ? [`Gratuity (18%): ${money(q.gratuity)}`] : []),
    `Estimated total: ${money(q.estimatedTotal)}`,
    ...(q.deposit != null ? [`Deposit required (50%, part of the payment): ${money(q.deposit)}`] : []),
    ...(q.pending.length ? ["", "Pending confirmation:", ...q.pending.map((p) => `- ${p}`)] : []),
  ];
  return rows.join("\n");
}

async function notify(id: string, reference: string, r: QuoteRequest, q: Quote) {
  const result = await notifyOwner(
    { subject: `New Catering Quotation Request - ${reference}`, text: summaryText(reference, r, q), replyTo: r.customer.email },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `catering-quotation-${id}` },
  );
  return result.sent;
}

/** Recalculates everything from the approved menu, saves the quotation once per request, then notifies the catering team. */
export async function submitQuotation({ requestId, reference, trap, request }: Input): Promise<SubmitQuotationResult> {
  const errors = quoteBlockers(request, new Date());
  if (errors.length) return { ok: false, errors };
  if (trap) return { ok: true, reference, notified: true }; // filled only by bots: nothing saved or sent

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const table = () => supabaseAdmin.from("catering_quotations");
  const mark = (id: string, sent: boolean) => table().update({ email_status: sent ? "team_notified" : "failed" }).eq("id", id);

  const findExisting = async () => (await table().select("id, reference, email_status, totals").eq("request_id", requestId).maybeSingle()).data;
  const existing = await findExisting();
  if (existing) {
    // Same request sent again (double press or retry): never a second record, only a retried notification.
    if (existing.email_status === "team_notified") return { ok: true, reference: existing.reference, notified: true };
    const sent = await notify(existing.id, existing.reference, request, existing.totals as unknown as Quote);
    await mark(existing.id, sent);
    return { ok: true, reference: existing.reference, notified: sent };
  }

  let miles: number | null = null;
  if (request.service === "delivery") {
    try {
      const v = await verifyAndMeasure(`${request.address.street}, ${request.address.city}, ${request.address.state} ${request.address.zip}`, `${cateringDispatch.street}, ${cateringDispatch.cityStateZip}`);
      if (v.ok) miles = v.miles;
    } catch (e) {
      console.error("Delivery distance unavailable for quotation", e);
    }
  }
  const quote = computeQuote(request, miles);
  const row = (ref: string) => ({
    request_id: requestId, reference: ref,
    customer_name: request.customer.name, customer_company: request.customer.company, customer_email: request.customer.email, customer_phone: request.customer.phone,
    event_date: request.eventDate, event_time: request.eventTime, guests: request.guests, service: request.service ?? "",
    details: {
      address: request.service === "pickup" ? null : request.address, pickupLocation: request.pickupLocation, instructions: request.instructions,
      serviceRequirements: request.serviceRequirements, warmingKits: request.warmingKits, disposables: request.disposables, notes: request.notes, miles,
    },
    items: quote.lines, totals: quote, food_subtotal: quote.food, estimated_total: quote.estimatedTotal,
  });

  let ref = reference;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await table().insert(row(ref)).select("id").single();
    if (data) {
      const sent = await notify(data.id, ref, request, quote);
      await mark(data.id, sent);
      return { ok: true, reference: ref, notified: sent };
    }
    if (error?.code !== "23505") { console.error("Saving catering quotation failed", error); break; }
    const raced = await findExisting();
    if (raced) return { ok: true, reference: raced.reference, notified: raced.email_status === "team_notified" };
    ref = newQuotationReference(new Date()); // reference already used by another quotation
  }
  return { ok: false, errors: ["We couldn't save your quotation request. Please try again."] };
}
