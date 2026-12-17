import { z } from "zod";
import { cateringProducts, type CateringProduct } from "@/data/catering";

/**
 * Catering is a simple inquiry: the site only adds up the selected food. There is no minimum order, guest count or notice period,
 * and no delivery fee, service charge, tax or deposit is calculated here; the catering team confirms those personally.
 */
export const cateringQuoteConfig = {
  maxGuests: 2000,
  maxQuantity: 500,
  timeZone: "America/New_York",
};

const round2 = (n: number) => Math.round(n * 100) / 100;
export const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* ---------- Cart: line id -> quantity. Prices are never stored; they always come from the approved menu. ---------- */
export type QuoteCart = Record<string, number>;
export type QuoteLine = { id: string; productId: string; name: string; variation: string; portion: string; unitPrice: number; quantity: number; total: number };

export const lineId = (productId: string, optionId: string, choices: number[] = []) =>
  [productId, optionId, ...(choices.length ? [[...choices].sort((a, b) => a - b).join("+")] : [])].join(":");

export function clampQuantity(n: number) {
  return Math.min(cateringQuoteConfig.maxQuantity, Math.max(0, Number.isFinite(n) ? Math.floor(n) : 0));
}

export function setLineQuantity(cart: QuoteCart, id: string, quantity: number): QuoteCart {
  const next = { ...cart };
  const q = clampQuantity(quantity);
  if (q === 0 || !resolveLine(id, q)) delete next[id];
  else next[id] = q;
  return next;
}

/** A line exists only for an approved product, option and (where required) a complete set of choices. */
export function resolveLine(id: string, quantity: number, products: CateringProduct[] = cateringProducts): QuoteLine | null {
  const [productId, optionId, rawChoices, ...rest] = id.split(":");
  const product = products.find((p) => p.id === productId);
  const option = product?.options.find((o) => o.id === optionId);
  if (!product || !option || rest.length || !Number.isInteger(quantity) || quantity < 1 || quantity > cateringQuoteConfig.maxQuantity) return null;
  let variation = option.label;
  if (product.choose) {
    const picks = (rawChoices ?? "").split("+").map(Number);
    const from = product.choose.from;
    if (picks.length !== product.choose.count || picks.some((i) => !Number.isInteger(i) || i < 0 || i >= from.length)) return null;
    if (lineId(product.id, option.id, picks) !== id) return null;
    variation = picks.map((i) => from[i]).join(" + ");
  } else if (rawChoices !== undefined) return null;
  return { id, productId: product.id, name: product.name, variation, portion: option.portion, unitPrice: option.price, quantity, total: round2(option.price * quantity) };
}

export function quoteLines(cart: QuoteCart): QuoteLine[] {
  const product = (l: QuoteLine) => cateringProducts.findIndex((p) => p.id === l.productId);
  const option = (l: QuoteLine) => cateringProducts[product(l)]?.options.findIndex((o) => o.id === l.id.split(":")[1]) ?? 0;
  return Object.entries(cart).map(([id, q]) => resolveLine(id, q)).filter((l): l is QuoteLine => l !== null)
    .sort((a, b) => product(a) - product(b) || option(a) - option(b) || a.id.localeCompare(b.id));
}

export const foodSubtotal = (cart: QuoteCart) => round2(quoteLines(cart).reduce((s, l) => s + l.total, 0));

/* ---------- Inquiry request ---------- */
export type ServiceId = "delivery" | "pickup";
export const serviceLabels: Record<ServiceId, string> = { delivery: "Delivery", pickup: "Pickup" };

export type QuoteRequest = {
  cart: QuoteCart;
  /** Optional: 0 = not given. */
  guests: number; eventDate: string; eventTime: string;
  /** Optional preference only; nothing is priced or assigned from it. */
  service: ServiceId | null;
  /** Optional, free text. */
  address: string;
  notes: string;
  customer: { name: string; company: string; email: string; phone: string };
};

export const emptyQuoteRequest = (): QuoteRequest => ({
  cart: {}, guests: 0, eventDate: "", eventTime: "", service: null, address: "", notes: "",
  customer: { name: "", company: "", email: "", phone: "" },
});

const text = (max: number) => z.string().trim().max(max);
export const quoteRequestSchema = z.object({
  cart: z.record(z.string().max(80), z.number().int().min(1).max(cateringQuoteConfig.maxQuantity)).refine((c) => Object.keys(c).length <= 80),
  guests: z.number().int().min(0).max(cateringQuoteConfig.maxGuests),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  eventTime: z.string().regex(/^\d{2}:\d{2}$/),
  service: z.enum(["delivery", "pickup"]).nullable(),
  address: text(300),
  notes: text(1000),
  customer: z.object({ name: text(100), company: text(120), email: text(255), phone: text(30) }),
});

/* ---------- Dates: event times are Columbus local time ---------- */
function zoneOffsetMs(ms: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms));
  const v = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"), v("second")) - ms;
}

/** Epoch milliseconds of an event date and time in the restaurant's time zone, or null when invalid. */
export function eventInstant(date: string, time: string, timeZone = cateringQuoteConfig.timeZone): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const wall = Date.parse(`${date}T${time}:00Z`);
  if (Number.isNaN(wall)) return null;
  const first = wall - zoneOffsetMs(wall, timeZone);
  return wall - zoneOffsetMs(first, timeZone);
}

/** yyyy-mm-dd for a moment, in the restaurant's time zone. */
export function localDate(now: Date, timeZone = cateringQuoteConfig.timeZone) {
  return new Date(now.getTime() + zoneOffsetMs(now.getTime(), timeZone)).toISOString().slice(0, 10);
}

export function formatEventDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const d = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
export function formatEventTime(time: string) {
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m) return "";
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}

/* ---------- Validation: the same rules run in the browser and again on the server ---------- */
const emailOk = (s: string) => z.string().email().max(255).safeParse(s.trim()).success;
const phoneOk = (s: string) => /^[\d\s()+.-]{7,30}$/.test(s.trim()) && s.replace(/\D/g, "").length >= 7;

/** The only requirements: at least one item, a way to reach the customer, and when the event is. */
export function quoteBlockers(r: QuoteRequest, now: Date): string[] {
  const b: string[] = [];
  if (quoteLines(r.cart).length === 0) b.push("Select at least one catering item.");
  if (!r.customer.name.trim()) b.push("Full name is required.");
  if (!emailOk(r.customer.email)) b.push("A valid email address is required.");
  if (!phoneOk(r.customer.phone)) b.push("A valid telephone number is required.");
  if (!r.eventDate) b.push("Choose an event date.");
  if (!r.eventTime) b.push("Choose an event time.");
  if (r.eventDate && r.eventTime) {
    const at = eventInstant(r.eventDate, r.eventTime);
    if (at == null || at <= now.getTime()) b.push("The event date and time must be in the future.");
  }
  return b;
}

/* ---------- Calculation: selected food only ---------- */
export type Quote = { lines: QuoteLine[]; food: number };

export function computeQuote(r: Pick<QuoteRequest, "cart">): Quote {
  const lines = quoteLines(r.cart);
  return { lines, food: round2(lines.reduce((s, l) => s + l.total, 0)) };
}

/* ---------- Quotation reference ---------- */
export const referencePattern = /^ZQ-\d{6}-[A-HJ-NP-Z2-9]{4}$/;
export function newQuotationReference(now: Date): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `ZQ-${localDate(now).slice(2).replace(/-/g, "")}-${Array.from(bytes, (x) => alphabet[x % alphabet.length]).join("")}`;
}

export const subtotalLabel = "Estimated Food Subtotal";
export const availabilityNotice = "All catering requests are subject to availability and confirmation by our catering team.";
/** Fine print printed on every preliminary quotation, word for word as approved by the owner. */
export const importantInformation = {
  title: "Important Information",
  paragraphs: [
    "This preliminary quotation is based on your selected menu items and quantities and is provided for estimation purposes only. Final pricing and arrangements are subject to confirmation based on the number of guests, event requirements, location, delivery distance and availability.",
    "Applicable sales tax, an 18% service charge, delivery charges and any additional services or equipment requirements will be confirmed in the final quotation.",
    "Our catering team will contact you personally to review your requirements, finalize your arrangements and confirm any applicable payment or deposit terms.",
    "Submission of this inquiry does not constitute a confirmed booking or payment commitment.",
  ],
};
