import { expect, test } from "bun:test";
import { normalizeOrder, standardGuests, initialCateringOrder, continueLabels } from "./catering-order";

const base = initialCateringOrder("boxed-meals");

test("Catering planner never allows fewer than 10 guests", () => {
  expect(base.guests).toBe(10);
  expect(normalizeOrder({ ...base, guests: 5 }).guests).toBe(10);
});

test("Vegetarian and vegan guests default to zero", () => {
  expect(base.vegetarian).toBe(0);
  expect(base.vegan).toBe(0);
});

test("Vegetarian plus vegan guests cannot exceed the total", () => {
  const o = normalizeOrder({ ...base, guests: 10, vegetarian: 7, vegan: 6 });
  expect(o.vegetarian + o.vegan).toBe(10);
  expect(o.vegan).toBe(3);
});

test("Standard guests are the remainder after dietary guests", () => {
  expect(standardGuests(normalizeOrder({ ...base, guests: 20, vegetarian: 4, vegan: 3 }))).toBe(13);
});

test("Lowering the guest count trims dietary counts to fit", () => {
  const o = normalizeOrder({ ...base, guests: 12, vegetarian: 14, vegan: 2 });
  expect(o).toMatchObject({ guests: 12, vegetarian: 12, vegan: 0 });
});

test("Continue button matches the selected catering style", () => {
  expect(continueLabels["boxed-meals"]).toBe("Continue to Boxed Meals");
  expect(continueLabels["buffet-packages"]).toBe("Continue to Buffet Packages");
  expect(continueLabels["build-your-own-trays"]).toBe("Start Building Your Menu");
});

import { setCartQuantity, boxedMealsSummary, lineSubtotal } from "./catering-order";
const chicken = { id: "c", section: "boxed-meals", name: "Chicken", unitPrice: 15, vegetarian: false };
const falafel = { id: "f", section: "boxed-meals", name: "Falafel", unitPrice: 15, vegetarian: true };

test("Boxed meals cost $15 each and subtotals multiply", () => {
  expect(lineSubtotal({ unitPrice: 15, quantity: 12 })).toBe(180);
});

test("Boxed meal minimum is 10 meals combined, not 10 of each", () => {
  let cart = setCartQuantity({}, chicken, 6);
  cart = setCartQuantity(cart, falafel, 4);
  const s = boxedMealsSummary(initialCateringOrder("boxed-meals"), cart);
  expect(s.meals).toBe(10);
  expect(s.belowMinimum).toBe(false);
  expect(boxedMealsSummary(initialCateringOrder("boxed-meals"), setCartQuantity({}, chicken, 9)).belowMinimum).toBe(true);
});

test("Fewer meals than guests is flagged; more meals is allowed", () => {
  const order = { ...initialCateringOrder("boxed-meals"), guests: 10 };
  expect(boxedMealsSummary(order, setCartQuantity({}, chicken, 7)).mealsShortOfGuests).toBe(3);
  const over = boxedMealsSummary(order, setCartQuantity({}, chicken, 14));
  expect(over.meals).toBe(14);
  expect(over.mealsShortOfGuests).toBe(0);
});

test("Vegetarian meals counted; vegan requests need Zaki confirmation", () => {
  const order = { ...initialCateringOrder("boxed-meals"), guests: 10, vegetarian: 3, vegan: 1 };
  const s = boxedMealsSummary(order, setCartQuantity(setCartQuantity({}, falafel, 2), chicken, 8));
  expect(s.vegetarianMeals).toBe(2);
  expect(s.vegetarianShort).toBe(1);
  expect(s.veganNeedsConfirmation).toBe(true);
  expect(s.subtotal).toBe(150);
});

test("Setting a quantity to zero removes it from the cart", () => {
  expect(setCartQuantity(setCartQuantity({}, chicken, 3), chicken, 0)).toEqual({});
});

import { buffetProteinsValid, toggleProtein, buffetDietaryNotes, halfTrayPrice, removeCartLine, cartSubtotal } from "./catering-order";
const classic = { proteinCount: 1 }, signature = { proteinCount: 2 }, feast = { proteinCount: 3 };

test("Classic buffet needs exactly one protein", () => {
  expect(buffetProteinsValid(classic, [])).toBe(false);
  expect(buffetProteinsValid(classic, ["chicken"])).toBe(true);
  expect(toggleProtein(classic, ["chicken"], "gyro")).toEqual(["gyro"]);
});

test("Signature buffet needs exactly two different proteins", () => {
  expect(buffetProteinsValid(signature, ["chicken"])).toBe(false);
  expect(buffetProteinsValid(signature, ["chicken", "chicken"])).toBe(false);
  expect(buffetProteinsValid(signature, ["chicken", "gyro"])).toBe(true);
  expect(toggleProtein(signature, ["chicken", "gyro"], "falafel")).toEqual(["chicken", "gyro"]);
});

test("Feast buffet always includes all three proteins", () => {
  expect(toggleProtein(feast, [], "chicken")).toEqual(["chicken", "gyro", "falafel"]);
  expect(buffetProteinsValid(feast, ["chicken", "gyro", "falafel"])).toBe(true);
});

test("Buffet subtotal is price per person times guests", () => {
  const pkg = { id: "b", section: "buffet-packages", name: "Signature", unitPrice: 18.5, vegetarian: false };
  const cart = setCartQuantity({}, pkg, 12, { proteins: ["chicken", "gyro"] });
  expect(cartSubtotal(cart)).toBe(222);
  expect(removeCartLine(cart, "b")).toEqual({});
});

test("Vegetarian guests without falafel get a recommendation; vegan always needs confirmation", () => {
  expect(buffetDietaryNotes({ vegetarian: 2, vegan: 0 }, ["chicken"])).toHaveLength(1);
  expect(buffetDietaryNotes({ vegetarian: 2, vegan: 0 }, ["falafel"])).toHaveLength(0);
  expect(buffetDietaryNotes({ vegetarian: 0, vegan: 1 }, ["falafel"])[0]).toContain("confirm");
});

test("Half trays cost 60% of the full tray price", () => {
  expect(halfTrayPrice(100)).toBe(60);
});

import { recommendTrays, trayCartProduct, trayPrice } from "./catering-order";

test("Half tray costs 60% of the full tray", () => {
  expect(halfTrayPrice(85)).toBe(51);
  expect(halfTrayPrice(65)).toBe(39);
  expect(halfTrayPrice(20)).toBe(12);
});

test("25 servings recommends two full trays and one half tray", () => {
  expect(recommendTrays(25, 10)).toEqual({ full: 2, half: 1 });
  expect(recommendTrays(27, 10)).toEqual({ full: 3, half: 0 });
});

test("Full and half trays of the same product are separate cart lines", () => {
  const p = { id: "tray-x", name: "X", fullPrice: 85, fullYield: 10, vegetarian: false, unit: "servings" };
  const f = trayCartProduct(p, "full"), h = trayCartProduct(p, "half");
  expect(f.id).not.toBe(h.id);
  expect(h.servingSize).toBe(5);
  expect(trayPrice(p, "half")).toBe(51);
});

import { orderSubtotals, foodSubtotal, setCartQuantity as setQ } from "./catering-order";

test("Drinks & Extras get their own subtotal and are excluded from food", () => {
  let c = {};
  c = setQ(c, { id: "soda", section: "beverages", name: "Canned Soda", unitPrice: 2.5, vegetarian: true }, 12);
  c = setQ(c, { id: "kit", section: "extras", name: "Warming Kit", unitPrice: 15, vegetarian: true }, 2);
  c = setQ(c, { id: "box", section: "boxed-meals", name: "Box", unitPrice: 15, vegetarian: false }, 10);
  const s = orderSubtotals(c);
  expect(s.groups.map((g) => [g.id, g.subtotal])).toEqual([["boxed", 150], ["extras", 60]]);
  expect(s.combined).toBe(210);
  expect(foodSubtotal(c)).toBe(150);
});

import { plannerMissing } from "./catering-order";

test("Event details need date, time, fulfillment and a verified delivery address", () => {
  const o = initialCateringOrder("boxed-meals");
  expect(plannerMissing(o)).toContain("Delivery or pickup");
  const pickup = { ...o, fulfillment: "pickup", pickupLocation: "budd-dairy", eventDate: "2026-12-10", eventTime: "12:00" };
  expect(plannerMissing(pickup)).toEqual([]);
  const delivery = { ...pickup, fulfillment: "delivery", address: { ...o.address, street: "1 Main St", city: "Columbus", zip: "43215" } };
  expect(plannerMissing(delivery)).toEqual(["Address verification"]);
  expect(plannerMissing({ ...delivery, distance: { miles: 3, verifiedAddress: "x" } })).toEqual([]);
});
