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
