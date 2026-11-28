export type CateringStyleId = "boxed-meals" | "buffet-packages" | "build-your-own-trays";

export type CateringOrder = {
  guests: number;
  vegetarian: number;
  vegan: number;
  dietaryNotes: string;
  style: CateringStyleId;
};

export const CATERING_MIN_GUESTS = 5;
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
  return { guests: CATERING_MIN_GUESTS, vegetarian: 0, vegan: 0, dietaryNotes: "", style };
}

/* ---------- Shared catering cart (boxed meals now; buffets, trays, desserts, drinks, services later) ---------- */

export type CartSection = "boxed-meals" | "buffet-packages" | "full-trays" | "half-trays" | "desserts" | "beverages" | "services";

export type CartProduct = { id: string; section: CartSection; name: string; unitPrice: number; vegetarian: boolean };
export type CartLine = CartProduct & { quantity: number };
export type CateringCart = Record<string, CartLine>;

export const CATERING_MAX_QUANTITY = 5000;
export const BOXED_MEALS_MINIMUM = 5;

export function clampQuantity(n: number) {
  return Math.min(CATERING_MAX_QUANTITY, Math.max(0, whole(n)));
}

export function setCartQuantity(cart: CateringCart, product: CartProduct, quantity: number): CateringCart {
  const q = clampQuantity(quantity);
  const next = { ...cart };
  if (q === 0) delete next[product.id];
  else next[product.id] = { ...product, quantity: q };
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
