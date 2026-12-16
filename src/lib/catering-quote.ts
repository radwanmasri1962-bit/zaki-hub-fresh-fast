import { z } from "zod";
import { cateringProducts, warmingKit, type CateringProduct } from "@/data/catering";
import { locations } from "@/data/locations";
import { deliveryFeeFor, type DeliveryFee } from "./catering-delivery";

/** Commercial rules managed by Zaki. Change values here only; every screen, the quotation and the server read them. */
export const cateringQuoteConfig = {
  minGuests: 10,
  maxGuests: 2000,
  /** Food only: excludes delivery, gratuity, taxes, equipment and service charges. */
  minFoodSubtotal: 200,
  maxQuantity: 500,
  gratuity: { rate: 0.18, aboveGuests: 10, basis: "food" as "food" | "food-and-equipment" },
  deposit: { rate: 0.5, aboveAmount: 300, basis: "estimated-total" as "estimated-total" | "food" },
  /** null = not verified yet: sales tax is shown as pending, never as zero and never guessed. */
  salesTaxRate: null as number | null,
  /** Advance notice: regular orders by guest count (first matching row wins); holiday periods are month-day ranges that repeat every year. */
  notice: {
    regular: [{ maxGuests: 10, hours: 24 }, { maxGuests: Infinity, hours: 48 }],
    holidayHours: 72,
    holidayPeriods: [{ from: "12-15", to: "01-02" }],
  },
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
/** Food amount still needed to reach the minimum order (0 once met). */
export const minimumShortfall = (cart: QuoteCart) => Math.max(0, round2(cateringQuoteConfig.minFoodSubtotal - foodSubtotal(cart)));
export const shortfallMessage = (shortBy: number) => `Add ${money(shortBy)} more to meet our ${money(cateringQuoteConfig.minFoodSubtotal).replace(".00", "")} minimum catering order.`;

/* ---------- Quotation request ---------- */
export type ServiceId = "delivery" | "pickup" | "staffed";
export const serviceLabels: Record<ServiceId, string> = { delivery: "Delivery & Drop-off", pickup: "Customer Pickup", staffed: "Staffed Catering" };

export type QuoteRequest = {
  cart: QuoteCart;
  guests: number; eventDate: string; eventTime: string;
  service: ServiceId | null;
  address: { street: string; unit: string; city: string; state: string; zip: string };
  instructions: string;
  pickupLocation: string;
  serviceRequirements: string;
  warmingKits: number;
  disposables: "yes" | "no" | null;
  notes: string;
  customer: { name: string; company: string; email: string; phone: string };
};

export const emptyQuoteRequest = (): QuoteRequest => ({
  cart: {}, guests: cateringQuoteConfig.minGuests, eventDate: "", eventTime: "", service: null,
  address: { street: "", unit: "", city: "", state: "OH", zip: "" }, instructions: "", pickupLocation: "", serviceRequirements: "",
  warmingKits: 0, disposables: null, notes: "", customer: { name: "", company: "", email: "", phone: "" },
});

const text = (max: number) => z.string().trim().max(max);
export const quoteRequestSchema = z.object({
  cart: z.record(z.string().max(80), z.number().int().min(1).max(cateringQuoteConfig.maxQuantity)).refine((c) => Object.keys(c).length <= 80),
  guests: z.number().int().min(1).max(cateringQuoteConfig.maxGuests),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  eventTime: z.string().regex(/^\d{2}:\d{2}$/),
  service: z.enum(["delivery", "pickup", "staffed"]),
  address: z.object({ street: text(120), unit: text(60), city: text(60), state: text(2), zip: text(10) }),
  instructions: text(500), pickupLocation: text(40), serviceRequirements: text(1000),
  warmingKits: z.number().int().min(0).max(100),
  disposables: z.enum(["yes", "no"]),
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

export function isHolidayDate(date: string) {
  const md = date.slice(5);
  return md.length === 5 && cateringQuoteConfig.notice.holidayPeriods.some((p) => (p.from <= p.to ? md >= p.from && md <= p.to : md >= p.from || md <= p.to));
}

export function noticeHoursFor(date: string, guests: number) {
  const n = cateringQuoteConfig.notice;
  if (isHolidayDate(date)) return n.holidayHours;
  return (n.regular.find((r) => guests <= r.maxGuests) ?? n.regular[n.regular.length - 1])?.hours ?? n.holidayHours;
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

export function orderBlockers(r: Pick<QuoteRequest, "cart" | "guests">): string[] {
  const b: string[] = [];
  if (quoteLines(r.cart).length === 0) b.push("Add food to your order.");
  else if (minimumShortfall(r.cart) > 0) b.push(shortfallMessage(minimumShortfall(r.cart)));
  if (!Number.isInteger(r.guests) || r.guests < cateringQuoteConfig.minGuests) b.push(`Catering orders need a minimum of ${cateringQuoteConfig.minGuests} guests.`);
  return b;
}

export function quoteBlockers(r: QuoteRequest, now: Date): string[] {
  const b = orderBlockers(r);
  const at = eventInstant(r.eventDate, r.eventTime);
  if (!r.eventDate) b.push("Choose an event date.");
  if (!r.eventTime) b.push("Choose an event time.");
  if (r.eventDate && r.eventTime) {
    const hours = noticeHoursFor(r.eventDate, r.guests);
    if (at == null || at <= now.getTime()) b.push("The event date and time must be in the future.");
    else if (at - now.getTime() < hours * 3600_000) b.push(`Catering orders need at least ${hours} hours' notice.`);
  }
  if (!r.service) b.push("Choose delivery, pickup or staffed catering.");
  if (r.service === "delivery" || r.service === "staffed") {
    const a = r.address, what = r.service === "delivery" ? "Delivery" : "Event";
    if (a.street.trim().length < 3) b.push(`${what} address is required.`);
    if (a.city.trim().length < 2) b.push("City is required.");
    if (!/^[A-Za-z]{2}$/.test(a.state.trim())) b.push("State is required.");
    if (!/^\d{5}(-\d{4})?$/.test(a.zip.trim())) b.push("A valid ZIP code is required.");
  }
  if (r.service === "pickup" && !locations.some((l) => l.id === r.pickupLocation)) b.push("Choose a pickup location.");
  if (!Number.isInteger(r.warmingKits) || r.warmingKits < 0) b.push("Warming kit quantity is not valid.");
  if (!r.disposables) b.push("Tell us whether you would like complimentary disposables.");
  if (!r.customer.name.trim()) b.push("Full name is required.");
  if (!emailOk(r.customer.email)) b.push("A valid email address is required.");
  if (!phoneOk(r.customer.phone)) b.push("A valid telephone number is required.");
  return b;
}

/* ---------- Calculation ---------- */
export type Quote = {
  lines: QuoteLine[];
  food: number;
  equipment: number;
  /** null until a service is chosen. */
  delivery: { kind: "pickup" } | { kind: "staffed" } | ({ kind: "delivery" } & DeliveryFee) | null;
  gratuity: number;
  tax: number | null;
  estimatedTotal: number;
  /** A deposit is part of the order payment, never an extra charge. */
  deposit: number | null;
  /** Charges that still need manual confirmation; while any exist the total is an estimate. */
  pending: string[];
};

/** miles: verified one-way driving distance, or null when it has not been verified. */
export function computeQuote(r: Pick<QuoteRequest, "cart" | "guests" | "service" | "warmingKits">, miles: number | null): Quote {
  const c = cateringQuoteConfig;
  const lines = quoteLines(r.cart);
  const food = round2(lines.reduce((s, l) => s + l.total, 0));
  const equipment = round2(Math.max(0, Math.floor(r.warmingKits) || 0) * warmingKit.unitPrice);
  const delivery: Quote["delivery"] = r.service === "pickup" ? { kind: "pickup" } : r.service === "staffed" ? { kind: "staffed" } : r.service === "delivery" ? { kind: "delivery", ...deliveryFeeFor(miles) } : null;
  const deliveryFee = delivery?.kind === "delivery" && delivery.status === "quoted" ? delivery.fee : 0;
  const gratuity = r.guests > c.gratuity.aboveGuests ? round2((c.gratuity.basis === "food" ? food : food + equipment) * c.gratuity.rate) : 0;
  const tax = c.salesTaxRate == null ? null : round2((food + equipment) * c.salesTaxRate);
  const estimatedTotal = round2(food + equipment + deliveryFee + gratuity + (tax ?? 0));
  const depositBase = c.deposit.basis === "food" ? food : estimatedTotal;
  const deposit = depositBase > c.deposit.aboveAmount ? round2(depositBase * c.deposit.rate) : null;
  const pending: string[] = [];
  if (delivery?.kind === "delivery" && delivery.status === "pending") pending.push("Delivery fee pending confirmation");
  if (delivery?.kind === "delivery" && delivery.status === "custom") pending.push("Delivery beyond 20 miles: custom quotation");
  if (delivery?.kind === "staffed") pending.push("Staffed catering service: quoted separately");
  if (tax == null) pending.push("Applicable sales tax: confirmed by our catering team");
  return { lines, food, equipment, delivery, gratuity, tax, estimatedTotal, deposit, pending };
}

export function deliveryText(d: Quote["delivery"]): string {
  if (!d) return "";
  if (d.kind === "pickup") return "Pickup · no delivery charge";
  if (d.kind === "staffed") return "Quoted separately";
  if (d.status === "quoted") return money(d.fee);
  return d.status === "custom" ? "Custom quotation" : "Delivery fee pending confirmation";
}

/* ---------- Quotation reference ---------- */
export const referencePattern = /^ZQ-\d{6}-[A-HJ-NP-Z2-9]{4}$/;
export function newQuotationReference(now: Date): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `ZQ-${localDate(now).slice(2).replace(/-/g, "")}-${Array.from(bytes, (x) => alphabet[x % alphabet.length]).join("")}`;
}

export const quotationDisclaimer = "This quotation is subject to availability, final pricing verification and confirmation by Zaki Mediterranean Grill. Your catering order is not confirmed until accepted by our catering team.";
