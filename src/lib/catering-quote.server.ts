import { verifyAndMeasure } from "./catering-address.server";
import { cateringDispatch } from "./catering-delivery";
import { quotationLogoPng } from "./catering-quotation-assets";
import { quotationContent } from "./catering-quotation-doc";
import { quotationEmailConfig, quotationEmails, type QuotationEmail } from "./catering-quotation-emails";
import { computeQuote, newQuotationReference, quoteBlockers, type Quote, type QuoteRequest } from "./catering-quote";

export type SubmitQuotationResult =
  | { ok: true; reference: string; emailed: boolean }
  | { ok: false; errors: string[] };

type Input = { requestId: string; reference: string; createdAt: string; trap: string; request: QuoteRequest };
/** status is the saved email_status: it tells a retry which of the two emails the provider already accepted. */
type Saved = { id: string; reference: string; createdAt: string; request: QuoteRequest; quote: Quote; status: string };
type Attachment = { filename: string; content: string; content_id?: string };

function base64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** True only when Resend accepted the email. The key stops a repeated request from sending the same email twice. */
async function sendEmail(apiKey: string, email: QuotationEmail, attachments: Attachment[], idempotencyKey: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ from: quotationEmailConfig.from, to: [email.to], reply_to: email.replyTo, subject: email.subject, html: email.html, text: email.text, attachments }),
  });
  if (!res.ok) { console.error(`Resend refused ${idempotencyKey} [${res.status}]: ${await res.text()}`); return false; }
  const body = (await res.json().catch(() => null)) as { id?: string } | null;
  if (!body?.id) { console.error(`Resend gave no email id for ${idempotencyKey}`); return false; }
  console.log(`Resend accepted ${idempotencyKey}: ${body.id}`);
  return true;
}

/**
 * Sends the customer email and the internal catering email, both carrying the same generated PDF, and returns the
 * email_status to save: "emailed" only when Resend accepted both. An email already accepted is never sent again.
 */
async function deliverQuotationEmails(saved: Saved): Promise<string> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) { console.error(`Catering quotation ${saved.reference}: RESEND_API_KEY is not configured.`); return "failed"; }
  const { renderQuotationPdf } = await import("./catering-quotation-pdf");
  const content = quotationContent(saved);
  const bytes = await renderQuotationPdf(content);
  if (bytes.length < 1000 || new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") throw new Error("The quotation PDF was not generated.");
  const attachments: Attachment[] = [
    { filename: content.fileName, content: base64(bytes) },
    { filename: "zaki-logo.png", content: quotationLogoPng.replace(/^data:[^,]*,/, ""), content_id: quotationEmailConfig.logoCid },
  ];
  const emails = quotationEmails(saved);
  const [customer, internal] = await Promise.all([
    saved.status === "customer_sent" || sendEmail(apiKey, emails.customer, attachments, `catering-quotation-${saved.id}-customer`),
    saved.status === "internal_sent" || sendEmail(apiKey, emails.internal, attachments, `catering-quotation-${saved.id}-internal`),
  ]);
  return customer && internal ? "emailed" : customer ? "customer_sent" : internal ? "internal_sent" : "failed";
}

/** Recalculates everything from the approved menu, saves the quotation once per request, then emails it. */
export async function submitQuotation({ requestId, reference, createdAt, trap, request }: Input): Promise<SubmitQuotationResult> {
  const errors = quoteBlockers(request, new Date());
  if (errors.length) return { ok: false, errors };
  if (trap) return { ok: true, reference, emailed: true }; // filled only by bots: nothing saved or sent

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const table = () => supabaseAdmin.from("catering_quotations");
  const deliver = async (saved: Saved): Promise<SubmitQuotationResult> => {
    const status = await deliverQuotationEmails(saved).catch((e) => { console.error("Catering quotation email failed", e); return saved.status === "pending" ? "failed" : saved.status; });
    await table().update({ email_status: status }).eq("id", saved.id);
    return { ok: true, reference: saved.reference, emailed: status === "emailed" };
  };

  const findExisting = async () => (await table().select("id, reference, email_status, totals, details").eq("request_id", requestId).maybeSingle()).data;
  const retry = (row: NonNullable<Awaited<ReturnType<typeof findExisting>>>): Promise<SubmitQuotationResult> | SubmitQuotationResult => {
    // Same request sent again (double press or retry): never a second record, only the emails not yet accepted, built from what was saved.
    if (row.email_status === "emailed") return { ok: true, reference: row.reference, emailed: true };
    const kept = row.details as { request?: QuoteRequest; quotedAt?: string } | null;
    return deliver({ id: row.id, reference: row.reference, createdAt: kept?.quotedAt ?? createdAt, request: kept?.request ?? request, quote: row.totals as unknown as Quote, status: row.email_status });
  };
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
      serviceRequirements: request.serviceRequirements, warmingKits: request.warmingKits, disposables: request.disposables, notes: request.notes, miles, quotedAt: createdAt, request,
    },
    items: quote.lines, totals: quote, food_subtotal: quote.food, estimated_total: quote.estimatedTotal, email_status: "pending",
  });

  let ref = reference;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await table().insert(row(ref)).select("id").single();
    if (data) return deliver({ id: data.id, reference: ref, createdAt, request, quote, status: "pending" });
    if (error?.code !== "23505") { console.error("Saving catering quotation failed", error); break; }
    const raced = await findExisting();
    if (raced) return { ok: true, reference: raced.reference, emailed: raced.email_status === "emailed" };
    ref = newQuotationReference(new Date()); // reference already used by another quotation
  }
  return { ok: false, errors: ["We couldn't save your quotation request. Please try again."] };
}
