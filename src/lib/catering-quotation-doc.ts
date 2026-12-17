import { cateringAllergenNotice, cateringProducts } from "@/data/catering";
import {
  cateringQuoteConfig as config, formatEventDate, formatEventTime, importantInformation, money, serviceLabels, subtotalLabel,
  type Quote, type QuoteLine, type QuoteRequest,
} from "./catering-quote";

/** Everything one preliminary quotation needs; the browser preview, the download and the emailed attachment are all built from this. */
export type QuotationInput = { reference: string; createdAt: string; request: QuoteRequest; quote: Quote };

export type QuotationContent = {
  title: string;
  reference: string; createdAt: string; fileName: string;
  company: string[];
  meta: [string, string][];
  preparedFor: string[];
  event: string[];
  rows: { item: string; qty: string; unit: string; amount: string }[];
  /** The only figure: the selected food. No delivery, service charge, tax, deposit or payable total is ever printed. */
  totalLabel: string;
  total: string;
  vegetarian: { title: string; line: string } | null;
  notes: string[];
  important: { title: string; paragraphs: string[] };
  footer: { web: string; contact: string; thanks: [string, string] };
};

export const quotationCompany = {
  name: "Zaki Mediterranean Grill", address: "Budd Dairy Food Hall, 1086 N 4th St, Columbus, OH 43201",
  phone: "614-270-6291", email: "radwan@jaraai.co", web: "eatzakigrill.com", contactName: "Radwan Masri",
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "100% vegetarian" is stated only when every selected food item carries the Vegetarian label. */
export function isVegetarianOrder(lines: QuoteLine[]) {
  return lines.length > 0 && lines.every((l) => cateringProducts.find((p) => p.id === l.productId)?.labels.includes("Vegetarian") === true);
}

function row(l: QuoteLine) {
  const option = l.id.split(":")[1];
  const price = { unit: money(l.unitPrice), amount: money(l.total) };
  if (option === "full" || option === "half") return { item: `${l.name} (${l.portion.toLowerCase()})`, qty: `${l.quantity} ${option}-size tray${l.quantity === 1 ? "" : "s"}`, ...price };
  if (option === "piece") return { item: `${l.name} - additional pieces`, qty: plural(l.quantity, "piece"), ...price };
  return { item: `${l.name} - ${l.variation}`, qty: String(l.quantity), ...price };
}

export function quotationContent({ reference, createdAt, request: r, quote: q }: QuotationInput): QuotationContent {
  const c = quotationCompany;
  const quoteDate = new Date(createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: config.timeZone });
  const eventDate = new Date(`${r.eventDate}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const vegetarian = isVegetarianOrder(q.lines);
  const address = r.address.trim();

  return {
    title: "PRELIMINARY CATERING QUOTATION",
    reference, createdAt, fileName: `Zaki-Preliminary-Catering-Quotation-${reference}.pdf`,
    company: [c.name, c.address, c.phone, `${c.email} \u2022 ${c.web}`],
    meta: [["Reference", reference], ["Quote date", quoteDate], ["Event date", eventDate], ["Status", "Pending Confirmation"]],
    preparedFor: [r.customer.name, r.customer.company, r.customer.email, r.customer.phone].filter(Boolean),
    // Optional details the customer left out are simply not printed.
    event: [
      "Catering Inquiry", `${formatEventDate(r.eventDate)} \u2022 ${formatEventTime(r.eventTime)}`,
      [r.guests > 0 ? plural(r.guests, "guest") : "", r.service ? `${serviceLabels[r.service]} preferred` : ""].filter(Boolean).join(" | "),
      address,
    ].filter(Boolean),
    rows: q.lines.map(row),
    totalLabel: subtotalLabel.toUpperCase(), total: money(q.food),
    vegetarian: vegetarian ? { title: "100% VEGETARIAN ORDER", line: r.guests > 0 ? `Freshly prepared for ${plural(r.guests, "guest")}.` : "Every selected item is vegetarian." } : null,
    notes: [
      ...(r.notes ? [`Special requests: ${r.notes}`] : []),
      `${vegetarian ? "All items are vegetarian. " : ""}${cateringAllergenNotice}`,
    ],
    important: importantInformation,
    footer: { web: c.web, contact: `Catering & private events \u2022 Contact: ${c.contactName}, ${c.phone}`, thanks: ["Thank you for", "choosing Zaki!"] },
  };
}
