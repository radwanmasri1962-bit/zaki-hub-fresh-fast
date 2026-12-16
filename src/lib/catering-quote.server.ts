import { verifyAndMeasure } from "./catering-address.server";
import { cateringDispatch } from "./catering-delivery";
import { computeQuote, newQuotationReference, quoteBlockers, type Quote, type QuoteRequest } from "./catering-quote";

export type SubmitQuotationResult =
  | { ok: true; reference: string; emailed: boolean }
  | { ok: false; errors: string[] };

type Input = { requestId: string; reference: string; createdAt: string; trap: string; request: QuoteRequest };
type Saved = { id: string; reference: string; createdAt: string; request: QuoteRequest; quote: Quote };

/**
 * Sends the customer email and the internal catering email, both carrying the same generated PDF.
 * The site has no verified sender domain yet, so nothing can be sent: this reports that honestly instead of
 * pretending. Once the domain is set up, the two branded emails are sent from here.
 */
async function deliverQuotationEmails(saved: Saved): Promise<{ sent: boolean; status: string }> {
  console.warn(`Catering quotation ${saved.reference} saved; emails not sent: no sender email domain is configured.`);
  return { sent: false, status: "awaiting_email_setup" };
}

/** Recalculates everything from the approved menu, saves the quotation once per request, then emails it. */
export async function submitQuotation({ requestId, reference, createdAt, trap, request }: Input): Promise<SubmitQuotationResult> {
  const errors = quoteBlockers(request, new Date());
  if (errors.length) return { ok: false, errors };
  if (trap) return { ok: true, reference, emailed: true }; // filled only by bots: nothing saved or sent

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const table = () => supabaseAdmin.from("catering_quotations");
  const deliver = async (saved: Saved): Promise<SubmitQuotationResult> => {
    const result = await deliverQuotationEmails(saved).catch((e) => { console.error("Catering quotation email failed", e); return { sent: false, status: "failed" }; });
    await table().update({ email_status: result.sent ? "emailed" : result.status }).eq("id", saved.id);
    return { ok: true, reference: saved.reference, emailed: result.sent };
  };

  const findExisting = async () => (await table().select("id, reference, email_status, totals, created_at").eq("request_id", requestId).maybeSingle()).data;
  const retry = (row: NonNullable<Awaited<ReturnType<typeof findExisting>>>): Promise<SubmitQuotationResult> | SubmitQuotationResult =>
    // Same request sent again (double press or retry): never a second record or a second pair of emails, only a retried send.
    row.email_status === "emailed"
      ? { ok: true, reference: row.reference, emailed: true }
      : deliver({ id: row.id, reference: row.reference, createdAt, request, quote: row.totals as unknown as Quote });
  const existing = await findExisting();
  if (existing) return retry(existing);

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
      eventName: request.eventName, address: request.service === "pickup" ? null : request.address, pickupLocation: request.pickupLocation, instructions: request.instructions,
      serviceRequirements: request.serviceRequirements, warmingKits: request.warmingKits, disposables: request.disposables, notes: request.notes, miles, quotedAt: createdAt,
    },
    items: quote.lines, totals: quote, food_subtotal: quote.food, estimated_total: quote.estimatedTotal, email_status: "pending",
  });

  let ref = reference;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await table().insert(row(ref)).select("id").single();
    if (data) return deliver({ id: data.id, reference: ref, createdAt, request, quote });
    if (error?.code !== "23505") { console.error("Saving catering quotation failed", error); break; }
    const raced = await findExisting();
    if (raced) return { ok: true, reference: raced.reference, emailed: raced.email_status === "emailed" };
    ref = newQuotationReference(new Date()); // reference already used by another quotation
  }
  return { ok: false, errors: ["We couldn't save your quotation request. Please try again."] };
}
