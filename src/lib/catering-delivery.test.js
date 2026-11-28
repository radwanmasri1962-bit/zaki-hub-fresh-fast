import { expect, test } from "bun:test";
import { deliveryQuote } from "./catering-delivery";

const q = (miles, guests, food = 500) => deliveryQuote({ fulfillment: "delivery", miles, guests, foodSubtotal: food });

test("Delivery fee follows the distance and guest-count matrix", () => {
  expect(q(4.9, 10).fee).toBe(25);
  expect(q(5, 20).fee).toBe(20);
  expect(q(5.1, 19).fee).toBe(30);
  expect(q(12, 50).fee).toBe(25);
  expect(q(20, 30).fee).toBe(40);
});

test("Over 20 miles requires a custom quotation", () => {
  expect(q(20.1, 30).status).toBe("custom-quote");
});

test("Minimum food subtotal depends on the delivery zone", () => {
  expect(q(3, 10, 99)).toMatchObject({ minimumFood: 100, meetsMinimum: false, shortBy: 1 });
  expect(q(18, 10, 200)).toMatchObject({ minimumFood: 200, meetsMinimum: true });
});

test("No distance means no invented fee; pickup is free", () => {
  expect(q(null, 10).status).toBe("unverified");
  expect(deliveryQuote({ fulfillment: "pickup", miles: null, guests: 10, foodSubtotal: 0 })).toEqual({ status: "pickup", fee: 0 });
});
