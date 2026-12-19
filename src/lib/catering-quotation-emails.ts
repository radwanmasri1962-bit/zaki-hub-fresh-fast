import { formatEventDate, formatEventTime, money, serviceLabels, subtotalLabel } from "./catering-quote";
import { quotationCompany as c, type QuotationInput } from "./catering-quotation-doc";

/** Sender and the catering inbox. Imported only by server code, so neither address reaches the website pages. */
export const quotationEmailConfig = {
  from: "Zaki Mediterranean Grill <catering@mail.eatzakigrill.com>",
  cateringInbox: "radwan@jaraai.co",
  /** Content id of the wordmark attached inline to both emails. */
  logoCid: "zaki-logo",
};

export type QuotationEmail = { to: string; replyTo: string; subject: string; html: string; text: string };

export const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";
const font = "font-family:Helvetica,Arial,sans-serif";

export function layout(body: string) {
  return `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#f5f3e9;${font};color:#222222">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3e9"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #d9d2bf;border-top:4px solid #2b593d">
<tr><td style="padding:24px 28px 8px"><img src="cid:${quotationEmailConfig.logoCid}" width="120" alt="Zaki Mediterranean Grill" style="display:block;border:0;height:auto"></td></tr>
<tr><td style="padding:8px 28px 28px;font-size:15px;line-height:1.55">${body}</td></tr>
</table></td></tr></table></body></html>`;
}
export const p = (html: string) => `<p style="margin:0 0 14px">${html}</p>`;
export const facts = (rows: [string, string][]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px;width:100%;background:#f5f3e9;border-left:3px solid #d65313">${rows
    .map(([k, v]) => `<tr><td style="padding:5px 12px;font-size:14px;color:#555555;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:5px 12px 5px 0;font-size:14px;font-weight:bold;width:100%">${esc(v)}</td></tr>`)
    .join("")}</table>`;
export const plain = (rows: [string, string][]) => rows.map(([k, v]) => `${k}: ${v}`).join("\n");

/** The two emails for one inquiry. Rows without a value are left out, so no empty placeholders appear. */
export function quotationEmails({ reference, request: r, quote: q }: QuotationInput): { customer: QuotationEmail; internal: QuotationEmail } {
  const date = formatEventDate(r.eventDate), time = formatEventTime(r.eventTime);
  const preference = r.service ? serviceLabels[r.service] : "";
  const guests = r.guests > 0 ? String(r.guests) : "";
  const keep = (rows: [string, string][]) => rows.filter(([, v]) => v.trim() !== "");

  const details = keep([
    ["Date", date], ["Time", time], ["Estimated guests", guests], ["Preference", preference], ["Event address", r.address],
    [subtotalLabel, money(q.food)],
  ]);
  const hi = `Hi ${firstName(r.customer.name)},`;
  const intro = ["Thank you for choosing Zaki! Your catering inquiry has been received.", "Your preliminary catering quotation is attached, based on the menu items and quantities you selected:"];
  const outro = [
    "This preliminary quotation is for estimation purposes only and is not a confirmed booking or payment commitment.",
    "Our catering team will contact you personally to review your requirements, finalize your arrangements and confirm final pricing.",
    "We look forward to catering your next gathering!",
  ];
  const signature = [c.contactName, c.name, c.phone, c.email, c.web];

  const summary = keep([
    ["Reference", reference], ["Customer", r.customer.name], ["Company", r.customer.company],
    ["Email", r.customer.email], ["Telephone", r.customer.phone], ["Event date and time", `${date} at ${time}`],
    ["Estimated guests", guests], ["Preference", preference], ["Event address", r.address], ["Special requests", r.notes],
    [subtotalLabel, money(q.food)],
  ]);
  const internalNote = "The preliminary quotation sent to the customer is attached. Replying to this email writes to the customer.";

  return {
    customer: {
      to: r.customer.email, replyTo: quotationEmailConfig.cateringInbox,
      subject: `Your Zaki Preliminary Catering Quotation \u2013 ${date}`,
      html: layout([p(esc(hi)), ...intro.map((t) => p(esc(t))), facts(details), ...outro.map((t) => p(esc(t))),
        `<p style="margin:18px 0 0">Best,</p><p style="margin:10px 0 0;line-height:1.5"><strong style="color:#2b593d">${esc(signature[0] ?? "")}</strong><br>${signature.slice(1).map(esc).join("<br>")}</p>`].join("")),
      text: [hi, ...intro, plain(details), ...outro, ["Best,", "", ...signature].join("\n")].join("\n\n"),
    },
    internal: {
      to: quotationEmailConfig.cateringInbox, replyTo: r.customer.email,
      subject: `New Catering Inquiry | ${r.customer.name} | ${date}`,
      html: layout([`<p style="margin:0 0 14px;font-size:17px;font-weight:bold;color:#2b593d">New catering inquiry</p>`, facts(summary), p(esc(internalNote))].join("")),
      text: ["New catering inquiry", plain(summary), internalNote].join("\n\n"),
    },
  };
}
