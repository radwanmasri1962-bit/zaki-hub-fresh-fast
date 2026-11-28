import { deliveryQuote, type DeliveryQuote } from "./catering-delivery";
import {
  BOXED_MEALS_MINIMUM, cartLines, cartSubtotal, foodSubtotal, plannerMissing,
  type CartProduct, type CateringCart, type CateringOrder,
} from "./catering-order";

export const cateringStages = [
  { id: "event", label: "Event Details" },
  { id: "food", label: "Food" },
  { id: "extras", label: "Extras" },
  { id: "service", label: "Service" },
  { id: "requests", label: "Special Requests" },
  { id: "review", label: "Review" },
] as const;
export type CateringStageId = (typeof cateringStages)[number]["id"];

export const beverageOptions = [
  { id: "bev-coca-cola", name: "Coca-Cola", unitPrice: 2.5 },
  { id: "bev-diet-coke", name: "Diet Coke", unitPrice: 2.5 },
  { id: "bev-sprite", name: "Sprite", unitPrice: 2.5 },
  { id: "bev-fanta", name: "Fanta", unitPrice: 2.5 },
  { id: "bev-bottled-water", name: "Bottled Water", unitPrice: 2 },
] as const;

export function beverageProduct(id: string): CartProduct | null {
  const b = beverageOptions.find((x) => x.id === id);
  return b ? { id: b.id, section: "beverages", name: b.name, unitPrice: b.unitPrice, vegetarian: true } : null;
}

/** Adding the same beverage again increases its existing line; each beverage stays a separate line. */
export function addBeverageQuantity(cart: CateringCart, id: string, quantity: number) {
  return (cart[id]?.quantity ?? 0) + Math.max(0, Math.floor(quantity) || 0);
}

export type OrderEstimate = {
  food: number; extras: number; delivery: DeliveryQuote | null;
  deliveryFee: number | null; servicePending: boolean; estimatedTotal: number; pending: string[];
};

/** Running estimate: only confirmed charges are added; anything unpriced is listed as pending, never counted as zero. */
export function orderEstimate(order: CateringOrder, cart: CateringCart): OrderEstimate {
  const food = foodSubtotal(cart);
  const extras = Math.round((cartSubtotal(cart, "beverages") + cartSubtotal(cart, "extras")) * 100) / 100;
  const delivery = order.fulfillment ? deliveryQuote({ fulfillment: order.fulfillment, miles: order.distance?.miles ?? null, guests: order.guests, foodSubtotal: food }) : null;
  const deliveryFee = delivery?.status === "quoted" ? delivery.fee : delivery?.status === "pickup" ? 0 : null;
  const pending: string[] = [];
  if (!delivery) pending.push("Delivery or pickup not chosen");
  else if (delivery.status === "unverified") pending.push("Delivery charge (verify address)");
  else if (delivery.status === "custom-quote") pending.push("Delivery charge (custom quote)");
  const servicePending = order.fulfillment === "delivery";
  if (servicePending) pending.push("Service charge (subject to confirmation)");
  pending.push("Sales tax (calculated at confirmation)");
  return { food, extras, delivery, deliveryFee, servicePending, estimatedTotal: Math.round((food + extras + (deliveryFee ?? 0)) * 100) / 100, pending };
}

/** Reasons the catering request cannot be submitted yet. */
export function orderBlockers(order: CateringOrder, cart: CateringCart): string[] {
  const b = plannerMissing(order).map((m) => `Event details: ${m}`);
  const food = cartLines(cart).filter((l) => l.section !== "beverages" && l.section !== "extras");
  if (food.length === 0) b.push("Add food to your order");
  const boxedOnly = food.length > 0 && food.every((l) => l.section === "boxed-meals");
  const meals = food.filter((l) => l.section === "boxed-meals").reduce((s, l) => s + l.quantity, 0);
  if (boxedOnly && meals < BOXED_MEALS_MINIMUM) b.push(`Minimum ${BOXED_MEALS_MINIMUM} boxed meals`);
  if (order.fulfillment === "delivery" && !order.service) b.push("Choose a service option");
  const q = orderEstimate(order, cart).delivery;
  if (q?.status === "quoted" && !q.meetsMinimum && food.length > 0) b.push(`Delivery minimum food order of $${q.minimumFood} for this distance`);
  return b;
}

const VEG_MAIN_TRAYS = ["tray-falafel"];

/** Helpful warnings comparing dietary needs with the selected food. Never claims anything is vegan or gluten-free. */
export function dietaryWarnings(order: CateringOrder, cart: CateringCart): string[] {
  const w: string[] = [];
  const lines = cartLines(cart);
  if (order.vegetarian > 0) {
    const vegBoxed = lines.filter((l) => l.section === "boxed-meals" && l.vegetarian).reduce((s, l) => s + l.quantity, 0);
    const buffetFalafel = lines.some((l) => l.section === "buffet-packages" && l.proteins?.includes("falafel"));
    const falafelTray = lines.some((l) => VEG_MAIN_TRAYS.some((id) => l.id.startsWith(id)));
    if (!buffetFalafel && !falafelTray) {
      if (vegBoxed === 0) w.push(`You have ${order.vegetarian} vegetarian ${order.vegetarian === 1 ? "guest" : "guests"} but no vegetarian main dish selected yet.`);
      else if (vegBoxed < order.vegetarian) w.push(`${order.vegetarian} vegetarian guests, but only ${vegBoxed} vegetarian boxed ${vegBoxed === 1 ? "meal" : "meals"} selected.`);
    }
  }
  if (order.vegan > 0) w.push(`${order.vegan} vegan ${order.vegan === 1 ? "guest" : "guests"}: no items are confirmed vegan yet — the Zaki catering team will confirm suitable options.`);
  if (/gluten|celiac|coeliac/i.test(order.dietaryNotes)) w.push("No items are confirmed gluten-free yet — the Zaki catering team will review your request.");
  else if (order.dietaryNotes.trim()) w.push("The Zaki catering team will review your allergy and dietary notes against your selections.");
  return w;
}
