import { expect, test } from "bun:test";
import { addBeverageQuantity, beverageProduct, dietaryWarnings, orderBlockers, orderEstimate } from "./catering-checkout";
import { dayOfWeek, initialCateringOrder, setCartQuantity } from "./catering-order";

const meal = (id, vegetarian = false) => ({ id, section: "boxed-meals", name: id, unitPrice: 15, vegetarian });
const ready = { ...initialCateringOrder("boxed-meals"), fulfillment: "pickup", pickupLocation: "budd-dairy", eventDate: "2026-12-10", eventTime: "12:00" };

test("Selected date shows its day of the week", () => {
  expect(dayOfWeek("2026-12-10")).toBe("Thursday");
  expect(dayOfWeek("")).toBe("");
});

test("Beverages are separate lines and adding again increases quantity", () => {
  let cart = setCartQuantity({}, beverageProduct("bev-coca-cola"), 5);
  cart = setCartQuantity(cart, beverageProduct("bev-sprite"), 3);
  cart = setCartQuantity(cart, beverageProduct("bev-coca-cola"), addBeverageQuantity(cart, "bev-coca-cola", 2));
  expect(cart["bev-coca-cola"].quantity).toBe(7);
  expect(cart["bev-sprite"].quantity).toBe(3);
  expect(beverageProduct("bev-bottled-water").unitPrice).toBe(2);
  expect(beverageProduct("bev-fanta").unitPrice).toBe(2.5);
});

test("Estimate adds only confirmed charges; unverified delivery stays pending", () => {
  const cart = setCartQuantity(setCartQuantity({}, meal("m1"), 10), beverageProduct("bev-sprite"), 4);
  const e = orderEstimate({ ...ready, fulfillment: "delivery" }, cart);
  expect(e.estimatedTotal).toBe(160);
  expect(e.deliveryFee).toBe(null);
  expect(e.pending).toContain("Delivery charge (verify address)");
  expect(e.pending).toContain("Service charge (subject to confirmation)");
  const d = orderEstimate({ ...ready, fulfillment: "delivery", distance: { miles: 3, verifiedAddress: "x" } }, cart);
  expect(d.estimatedTotal).toBe(185);
});

test("Boxed-meal-only orders need 10 meals combined", () => {
  expect(orderBlockers(ready, setCartQuantity({}, meal("m1"), 9))).toContain("Minimum 10 boxed meals");
  const ten = setCartQuantity(setCartQuantity({}, meal("m1"), 6), meal("m2"), 4);
  expect(orderBlockers(ready, ten)).toEqual([]);
});

test("Vegetarian guests without a vegetarian main get a warning; vegan never auto-confirmed", () => {
  const o = { ...ready, vegetarian: 2, vegan: 1 };
  const w = dietaryWarnings(o, setCartQuantity({}, meal("m1"), 10));
  expect(w.some((x) => x.includes("no vegetarian main"))).toBe(true);
  expect(w.some((x) => x.includes("no items are confirmed vegan"))).toBe(true);
  expect(dietaryWarnings({ ...o, vegan: 0 }, setCartQuantity({}, meal("v", true), 2))).toEqual([]);
});
