import { formatEventDate, formatEventTime } from "./catering-quote";
import { esc, facts, firstName, layout, p, plain, quotationEmailConfig, type QuotationEmail } from "./catering-quotation-emails";
import { truckInquiryConfirmation, type TruckInquiry } from "./truck-inquiry";

/** The two emails for one food truck inquiry. Imported only by server code, so the inbox address stays off the website pages. */
export function truckInquiryEmails(r: TruckInquiry): { customer: QuotationEmail; internal: QuotationEmail } {
  const keep = (rows: [string, string][]) => rows.filter(([, v]) => v.trim() !== "");
  const date = formatEventDate(r.eventDate), time = formatEventTime(r.eventTime);
  const event = keep([["Event date", date], ["Event time", time], ["Event address", r.address], ["Estimated guest count", r.guests], ["Type of event", r.eventType]]);
  const summary = keep([
    ["Full name", r.name], ["Company or organization", r.company], ["Email", r.email], ["Phone number", r.phone],
    ...event, ["Additional information", r.notes],
  ]);
  const hi = `Hi ${firstName(r.name)},`;
  const intro = [`${truckInquiryConfirmation.title} ${truckInquiryConfirmation.body}`, "Here are the event details you sent us:"];
  const outro = [
    "This email confirms that we received your inquiry. It is not a booking confirmation, and availability has not been confirmed yet.",
    "If anything above needs correcting, simply reply to this email.",
  ];
  const signature = ["The Zaki Team", "Zaki Mediterranean Grill", "eatzakigrill.com"];
  const internalNote = "Sent from the Book a Zaki Food Truck form. Replying to this email writes to the customer.";

  return {
    customer: {
      to: r.email, replyTo: quotationEmailConfig.cateringInbox,
      subject: "We Received Your Zaki Food Truck Inquiry",
      html: layout([p(esc(hi)), ...intro.map((t) => p(esc(t))), facts(event), ...outro.map((t) => p(esc(t))),
        `<p style="margin:18px 0 0">Best,</p><p style="margin:10px 0 0;line-height:1.5"><strong style="color:#2b593d">${esc(signature[0] ?? "")}</strong><br>${signature.slice(1).map(esc).join("<br>")}</p>`].join("")),
      text: [hi, ...intro, plain(event), ...outro, ["Best,", "", ...signature].join("\n")].join("\n\n"),
    },
    internal: {
      to: quotationEmailConfig.cateringInbox, replyTo: r.email,
      subject: `New Zaki Food Truck Booking Inquiry \u2013 ${r.name}`,
      html: layout([`<p style="margin:0 0 14px;font-size:17px;font-weight:bold;color:#2b593d">New food truck booking inquiry</p>`, facts(summary), p(esc(internalNote))].join("")),
      text: ["New food truck booking inquiry", plain(summary), internalNote].join("\n\n"),
    },
  };
}
