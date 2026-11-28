export type CateringStyleId = "boxed-meals" | "buffet-packages" | "build-your-own-trays";

export type CateringOrder = {
  guests: number;
  vegetarian: number;
  vegan: number;
  dietaryNotes: string;
  style: CateringStyleId;
  fulfillment: "delivery" | "pickup" | null;
  address: { street: string; unit: string; city: string; state: string; zip: string; instructions: string };
  /** Set only by verified driving-route lookup; cleared whenever the address changes. */
  distance: { miles: number; verifiedAddress: string } | null;
  pickupLocation: string;
  eventDate: string;
  eventTime: string;
  eventType: string;
  service: "drop-off" | "buffet-setup" | "full-staffed" | null;
  specialRequests: string;
  customer: { name: string; company: string; email: string; phone: string };
};

export const CATERING_MIN_GUESTS = 10;
export const CATERING_MAX_GUESTS = 2000;

export const continueLabels: Record<CateringStyleId, string> = {
  "boxed-meals": "Continue to Boxed Meals",
  "buffet-packages": "Continue to Buffet Packages",
  "build-your-own-trays": "Start Building Your Menu",
};

const whole = (n: number) => (Number.isFinite(n) ? Math.floor(n) : 0);

export function clampGuests(n: number) {
  return Math.min(CATERING_MAX_GUESTS, Math.max(CATERING_MIN_GUESTS, whole(n)));
}

/** Keep vegetarian + vegan within the total guest count; vegan is trimmed first. */
export function normalizeOrder(order: CateringOrder): CateringOrder {
  const guests = clampGuests(order.guests);
  const vegetarian = Math.min(guests, Math.max(0, whole(order.vegetarian)));
  const vegan = Math.min(guests - vegetarian, Math.max(0, whole(order.vegan)));
  return { ...order, guests, vegetarian, vegan };
}

export function standardGuests(order: CateringOrder) {
  return order.guests - order.vegetarian - order.vegan;
}

export function initialCateringOrder(style: CateringStyleId): CateringOrder {
  return {
    guests: CATERING_MIN_GUESTS, vegetarian: 0, vegan: 0, dietaryNotes: "", style,
    fulfillment: null, address: { street: "", unit: "", city: "", state: "OH", zip: "", instructions: "" }, distance: null,
    pickupLocation: "", eventDate: "", eventTime: "", eventType: "", service: null,
    specialRequests: "", customer: { name: "", company: "", email: "", phone: "" },
  };
}

/* ---------- Shared catering cart (boxed meals now; buffets, trays, desserts, drinks, services later) ---------- */

export type CartSection = "boxed-meals" | "buffet-packages" | "full-trays" | "half-trays" | "desserts" | "beverages" | "extras" | "services";

export type CartProduct = { id: string; section: CartSection; name: string; unitPrice: number; vegetarian: boolean };
export type CartLine = CartProduct & { quantity: number; proteins?: string[]; dietaryNotes?: string[]; traySize?: "full" | "half"; servingSize?: number; servingUnit?: string };
export type CateringCart = Record<string, CartLine>;

export const CATERING_MAX_QUANTITY = 5000;
export const BOXED_MEALS_MINIMUM = 10;

export function clampQuantity(n: number) {
  return Math.min(CATERING_MAX_QUANTITY, Math.max(0, whole(n)));
}

export function setCartQuantity(cart: CateringCart, product: CartProduct, quantity: number, extra?: Pick<CartLine, "proteins" | "dietaryNotes" | "traySize" | "servingSize" | "servingUnit">): CateringCart {
  const q = clampQuantity(quantity);
  const next = { ...cart };
  if (q === 0) delete next[product.id];
  else next[product.id] = { ...product, ...extra, quantity: q };
  return next;
}

export function removeCartLine(cart: CateringCart, id: string): CateringCart {
  const next = { ...cart };
  delete next[id];
  return next;
}

export const lineSubtotal = (line: Pick<CartLine, "unitPrice" | "quantity">) => Math.round(line.unitPrice * line.quantity * 100) / 100;

export function cartLines(cart: CateringCart, section?: CartSection) {
  return Object.values(cart).filter((l) => !section || l.section === section);
}

export function cartSubtotal(cart: CateringCart, section?: CartSection) {
  return Math.round(cartLines(cart, section).reduce((sum, l) => sum + lineSubtotal(l), 0) * 100) / 100;
}

export function boxedMealsSummary(order: CateringOrder, cart: CateringCart) {
  const lines = cartLines(cart, "boxed-meals");
  const meals = lines.reduce((s, l) => s + l.quantity, 0);
  const vegetarianMeals = lines.filter((l) => l.vegetarian).reduce((s, l) => s + l.quantity, 0);
  const vegetarianShort = Math.max(0, order.vegetarian - vegetarianMeals);
  return {
    guests: order.guests,
    meals,
    vegetarianMeals,
    subtotal: cartSubtotal(cart, "boxed-meals"),
    belowMinimum: meals < BOXED_MEALS_MINIMUM,
    mealsShortOfGuests: Math.max(0, order.guests - meals),
    vegetarianShort,
    veganNeedsConfirmation: order.vegan > 0,
    notesNeedConfirmation: order.dietaryNotes.trim().length > 0,
  };
}

/* ---------- Buffet packages ---------- */

export type Protein = "chicken" | "gyro" | "falafel";
export const proteinLabels: Record<Protein, string> = {
  chicken: "Marinated grilled chicken",
  gyro: "Lamb and beef gyro",
  falafel: "House-made falafel",
};

export type BuffetRule = { proteinCount: 1 | 2 | 3 };

/** Classic = exactly 1, Signature = exactly 2 different, Feast = all 3 (fixed). */
export function buffetProteinsValid(rule: BuffetRule, proteins: Protein[]) {
  const unique = new Set(proteins);
  return unique.size === proteins.length && proteins.length === rule.proteinCount;
}

/** Toggle a protein, never exceeding the package's protein count. */
export function toggleProtein(rule: BuffetRule, proteins: Protein[], p: Protein): Protein[] {
  if (rule.proteinCount === 3) return ["chicken", "gyro", "falafel"];
  if (proteins.includes(p)) return proteins.filter((x) => x !== p);
  if (rule.proteinCount === 1) return [p];
  return proteins.length < rule.proteinCount ? [...proteins, p] : proteins;
}

export function buffetDietaryNotes(order: Pick<CateringOrder, "vegetarian" | "vegan">, proteins: Protein[]) {
  const notes: string[] = [];
  if (order.vegetarian > 0 && !proteins.includes("falafel"))
    notes.push(`You have ${order.vegetarian} vegetarian ${order.vegetarian === 1 ? "guest" : "guests"} — consider including house-made falafel as a vegetarian option.`);
  if (order.vegan > 0)
    notes.push(`${order.vegan} vegan ${order.vegan === 1 ? "guest" : "guests"}: the Zaki catering team will confirm suitable options. Standard buffets are not vegan (butter in the rice, egg in the garlic sauce, dairy in the tzatziki).`);
  return notes;
}

/* ---------- Trays (future block): full serves 10, half serves 5, half = 60% of full ---------- */
export const halfTrayPrice = (fullTrayPrice: number) => Math.round(fullTrayPrice * 0.6 * 100) / 100;

export type TraySize = "full" | "half";
export type TrayPricing = { id: string; name: string; fullPrice: number; fullYield: number; vegetarian: boolean; unit: "servings" | "pieces" };

/** Half tray yields half of a full tray. */
export const trayYield = (p: Pick<TrayPricing, "fullYield">, size: TraySize) => (size === "full" ? p.fullYield : p.fullYield / 2);
export const trayPrice = (p: Pick<TrayPricing, "fullPrice">, size: TraySize) => (size === "full" ? p.fullPrice : halfTrayPrice(p.fullPrice));
export const trayLineId = (productId: string, size: TraySize) => `${productId}--${size}`;

export function trayCartProduct(p: TrayPricing, size: TraySize): CartProduct & { traySize: TraySize; servingSize: number; servingUnit: string } {
  return {
    id: trayLineId(p.id, size), section: size === "full" ? "full-trays" : "half-trays",
    name: `${p.name} (${size === "full" ? "Full" : "Half"} Tray)`, unitPrice: trayPrice(p, size), vegetarian: p.vegetarian,
    traySize: size, servingSize: trayYield(p, size), servingUnit: p.unit,
  };
}

/** Fewest trays covering the target servings: full trays, then one half tray if the remainder fits in it. */
export function recommendTrays(servingsNeeded: number, fullYield: number) {
  const need = Math.max(0, whole(servingsNeeded));
  let full = Math.floor(need / fullYield);
  const rest = need - full * fullYield;
  let half = 0;
  if (rest > 0 && rest <= fullYield / 2) half = 1;
  else if (rest > 0) full += 1;
  return { full, half };
}

export function trayServings(full: number, half: number, fullYield: number) {
  return full * fullYield + half * (fullYield / 2);
}

/* ---------- Drinks & Extras: never count toward the food minimum ---------- */
export const subtotalGroups = [
  { id: "boxed", label: "Boxed Meals", sections: ["boxed-meals"] },
  { id: "buffet", label: "Buffet Packages", sections: ["buffet-packages"] },
  { id: "trays", label: "Catering Trays", sections: ["full-trays", "half-trays"] },
  { id: "extras", label: "Drinks & Extras", sections: ["beverages", "extras"] },
] as const satisfies readonly { id: string; label: string; sections: readonly CartSection[] }[];

/** Per-group subtotals (only groups with items) plus the combined subtotal. */
export function orderSubtotals(cart: CateringCart) {
  const groups = subtotalGroups
    .map((g) => {
      const lines = Object.values(cart).filter((l) => (g.sections as readonly CartSection[]).includes(l.section));
      return { id: g.id, label: g.label, count: lines.length, subtotal: Math.round(lines.reduce((s, l) => s + lineSubtotal(l), 0) * 100) / 100 };
    })
    .filter((g) => g.count > 0);
  return { groups, combined: cartSubtotal(cart) };
}

export function foodSubtotal(cart: CateringCart) {
  return Math.round(Object.values(cart).filter((l) => l.section !== "beverages" && l.section !== "extras").reduce((s, l) => s + lineSubtotal(l), 0) * 100) / 100;
}

/** Complimentary disposables: one set per guest. */
export const complimentaryDisposables = (guests: number) => ({ plates: guests, cutlery: guests, napkins: guests });

/** Event Details stage: fields still missing (dietary, event type and service are collected in later stages). */
export function plannerMissing(o: CateringOrder): string[] {
  const m: string[] = [];
  if (!o.eventDate) m.push("Event date");
  if (!o.eventTime) m.push("Event time");
  if (!o.fulfillment) m.push("Delivery or pickup");
  if (o.fulfillment === "delivery") {
    const a = o.address;
    if (!a.street.trim()) m.push("Street address");
    if (!a.city.trim()) m.push("City");
    if (!a.state.trim()) m.push("State");
    if (!/^\d{5}(-\d{4})?$/.test(a.zip.trim())) m.push("ZIP code");
    else if (a.street.trim() && a.city.trim() && !o.distance) m.push("Address verification");
  }
  if (o.fulfillment === "pickup" && !o.pickupLocation) m.push("Pickup location");
  return m;
}

/** Weekday name for a yyyy-mm-dd date, independent of the visitor's time zone. */
export function dayOfWeek(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const d = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
}
