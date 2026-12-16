import { cateringAllergenNotice, cateringProducts, quotationPickupUnits, warmingKit } from "@/data/catering";
import { locations } from "@/data/locations";
import {
  cateringQuoteConfig as config, formatEventDate, formatEventTime, money, quotationDisclaimer, serviceLabels,
  type Quote, type QuoteLine, type QuoteRequest,
} from "./catering-quote";

/** Everything one quotation needs; the browser preview, the download and the emailed attachment are all built from this. */
export type QuotationInput = { reference: string; createdAt: string; request: QuoteRequest; quote: Quote };

export type PanelLine = { text: string; bold?: boolean; gapBefore?: boolean };
export type QuotationContent = {
  reference: string; createdAt: string; fileName: string;
  company: string[];
  meta: [string, string][];
  preparedFor: string[];
  event: string[];
  rows: { item: string; qty: string; unit: string; amount: string }[];
  summary: [string, string][];
  totalLabel: "GRAND TOTAL" | "ESTIMATED TOTAL";
  total: string;
  deposit: [string, string] | null;
  vegetarian: { title: string; line: string } | null;
  notes: string[];
  service: { title: string; lines: PanelLine[] };
  payment: PanelLine[];
  footer: { web: string; contact: string; thanks: [string, string] };
};

export const quotationCompany = {
  name: "Zaki Mediterranean Grill", address: "Budd Dairy Food Hall, 1086 N 4th St, Columbus, OH 43201",
  phone: "614-270-6291", email: "radwan@jaraai.co", web: "eatzakigrill.com", contactName: "Radwan Masri",
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const shortDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });

export const quotationAddress = (r: QuoteRequest) => `${r.address.street}${r.address.unit ? `, ${r.address.unit}` : ""}, ${r.address.city}, ${r.address.state} ${r.address.zip}`;

export function quotationPickup(id: string) {
  const l = locations.find((x) => x.id === id);
  if (!l) return null;
  const unit = quotationPickupUnits[l.id];
  return { name: l.name, address: `${l.address}${unit ? `, ${unit}` : ""}, ${l.cityStateZip}` };
}

/** Where the food goes: the pickup location or the delivery / event address. */
export function quotationLocation(r: QuoteRequest) {
  if (r.service !== "pickup") return quotationAddress(r);
  const p = quotationPickup(r.pickupLocation);
  return p ? `${p.name}, ${p.address}` : "";
}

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
  const pickup = quotationPickup(r.pickupLocation);
  const time = formatEventTime(r.eventTime);
  const day = shortDate(r.eventDate);
  const guests = plural(r.guests, "guest");
  const quoteDate = new Date(createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: config.timeZone });
  const eventDate = new Date(`${r.eventDate}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  const rows = q.lines.map(row);
  if (r.warmingKits > 0) rows.push({ item: `${warmingKit.name} - rack, water pan and fuel`, qty: String(r.warmingKits), unit: money(warmingKit.unitPrice), amount: money(q.equipment) });

  const summary: [string, string][] = [["Catering food subtotal", money(q.food)]];
  if (q.equipment > 0) summary.push([`Warming kits (${r.warmingKits})`, money(q.equipment)]);
  if (q.gratuity > 0) summary.push([`Gratuity (${Math.round(config.gratuity.rate * 100)}%)`, money(q.gratuity)]);
  const d = q.delivery;
  if (d?.kind === "pickup") summary.push(["Pickup (no delivery fee)", money(0)]);
  if (d?.kind === "staffed") summary.push(["Staffed catering service", "Quoted separately"]);
  if (d?.kind === "delivery") summary.push(d.status === "quoted" ? [`Delivery (${d.miles} mi)`, money(d.fee)] : ["Delivery", d.status === "custom" ? "Custom quotation" : "Pending confirmation"]);
  summary.push(["Sales tax", q.tax == null ? "To be confirmed" : money(q.tax)]);

  const disposables = r.disposables === "yes" ? "Complimentary plates, cutlery, napkins and serving utensils requested." : "No utensils, plates or napkins requested.";
  const vegetarian = isVegetarianOrder(q.lines);
  const notes = [disposables];
  if (r.warmingKits > 0) notes.push(`${plural(r.warmingKits, "disposable warming kit")} requested.`);
  if (r.service === "staffed") notes.push(`Staffed catering requirements: ${r.serviceRequirements || "to be discussed with our catering team"}.`);
  if (r.notes) notes.push(`Allergies and special requests: ${r.notes}`);
  notes.push(`${vegetarian ? "All items are vegetarian. " : ""}${cateringAllergenNotice}`);

  const service: QuotationContent["service"] = r.service === "pickup"
    ? { title: "PICKUP", lines: [
        { text: pickup?.name ?? "", bold: true }, { text: pickup?.address ?? "" },
        { text: `Requested pickup at ${time} on ${day}.`, gapBefore: true }, { text: "No delivery charge." }, { text: disposables },
      ] }
    : { title: r.service === "staffed" ? "STAFFED CATERING" : "DELIVERY", lines: [
        { text: quotationAddress(r), bold: true },
        { text: `Requested ${r.service === "staffed" ? "service" : "delivery"} at ${time} on ${day}.`, gapBefore: true },
        ...(d?.kind === "delivery" ? [{ text: d.status === "quoted" ? `Verified driving distance ${d.miles} miles. Delivery fee ${money(d.fee)}.` : d.status === "custom" ? "Beyond 20 miles: delivery is quoted separately." : "Delivery fee pending confirmation." }] : []),
        ...(d?.kind === "staffed" ? [{ text: "Staffed service is quoted separately by our catering team." }] : []),
        ...(r.service === "delivery" && r.instructions ? [{ text: `Delivery instructions: ${r.instructions}` }] : []),
        { text: disposables },
      ] };

  const payment: PanelLine[] = [
    { text: quotationDisclaimer },
    { text: q.deposit != null
        ? `A ${Math.round(config.deposit.rate * 100)}% deposit of ${money(q.deposit)} confirms this order. The deposit is part of your payment, not an additional charge.`
        : "No payment has been taken.", gapBefore: true },
    ...(q.pending.length ? [{ text: `Still to be confirmed: ${q.pending.join("; ")}.` }] : []),
    { text: `To confirm or request changes, reply to your quotation email or call ${c.contactName.split(" ")[0]} at ${c.phone}.`, gapBefore: true },
  ];

  return {
    reference, createdAt, fileName: `Zaki-Catering-Quotation-${reference}.pdf`,
    company: [c.name, c.address, c.phone, `${c.email} \u2022 ${c.web}`],
    meta: [["Reference", reference], ["Quote date", quoteDate], ["Event date", eventDate], ["Status", "Pending Confirmation"]],
    preparedFor: [r.customer.name, r.customer.company, r.customer.email, r.customer.phone].filter(Boolean),
    event: [r.eventName || "Catering Order", `${formatEventDate(r.eventDate)} \u2022 ${time}`, `${guests} | ${r.service ? serviceLabels[r.service] : ""}`, r.service === "pickup" ? pickup?.name ?? "" : quotationAddress(r)],
    rows, summary,
    totalLabel: q.pending.length ? "ESTIMATED TOTAL" : "GRAND TOTAL", total: money(q.estimatedTotal),
    deposit: q.deposit != null ? [`Deposit to confirm (${Math.round(config.deposit.rate * 100)}%)`, money(q.deposit)] : null,
    vegetarian: vegetarian ? { title: "100% VEGETARIAN ORDER", line: `Freshly prepared for ${guests}.` } : null,
    notes, service, payment,
    footer: { web: c.web, contact: `Catering & private events \u2022 Contact: ${c.contactName}, ${c.phone}`, thanks: ["Thank you for", "choosing Zaki!"] },
  };
}
