import { expect, test } from "bun:test";
import { cateringProducts, veggiePlatterAppetizers } from "../data/catering";
import { deliveryFeeFor } from "./catering-delivery";
import {
  cateringQuoteConfig, computeQuote, emptyQuoteRequest, eventInstant, foodSubtotal, lineId, minimumShortfall, orderBlockers, quoteBlockers,
  quoteLines, quoteRequestSchema, resolveLine, setLineQuantity, shortfallMessage,
} from "./catering-quote";

const price = (id, opt) => cateringProducts.find((p) => p.id === id).options.find((o) => o.id === opt).price;
const now = new Date("2026-12-16T17:00:00Z"); // noon in Columbus
const valid = (patch = {}) => ({
  ...emptyQuoteRequest(), cart: { "tray-grilled-chicken:full": 2 }, guests: 10, eventDate: "2026-12-21", eventTime: "12:00",
  service: "pickup", pickupLocation: "worthington", disposables: "yes",
  customer: { name: "Sara Lee", company: "", email: "sara@example.com", phone: "614-555-0100" }, ...patch,
});

test("Bowls are $17 and the Veggie Platter is $20", () => {
  expect(["zaki-chicken-bowl", "gyro-bowl", "falafel-bowl"].map((id) => price(id, "each"))).toEqual([17, 17, 17]);
  expect(price("veggie-platter", "each")).toBe(20);
});

test("All five wraps are $13 alone and $15 with Stacy's pita chips, ordered separately", () => {
  const wraps = cateringProducts.filter((p) => p.group === "wraps");
  expect(wraps.map((p) => p.name)).toEqual(["Chicken Shawarma", "Gyro the Hero", "Chicken Gyro", "Revenge of the Falafel", "Veggie Gyro"]);
  for (const w of wraps) expect(w.options.map((o) => [o.label, o.price])).toEqual([["Wrap Only", 13], ["Wrap with Stacy's Pita Chips", 15]]);
  const cart = { "veggie-gyro:wrap": 4, "veggie-gyro:chips": 3 };
  expect(quoteLines(cart).map((l) => l.total)).toEqual([52, 45]);
});

test("All 12 trays carry their own approved full and half prices and portions", () => {
  const trays = cateringProducts.filter((p) => !["bowls", "wraps"].includes(p.group));
  expect(trays.map((p) => [p.name, price(p.id, "full"), price(p.id, "half"), p.options[0].portion, p.options[1].portion])).toEqual([
    ["Grilled Chicken", 110, 60, "Serves 10", "Serves 5"],
    ["Lamb Gyro", 110, 60, "Serves 10", "Serves 5"],
    ["Falafel", 80, 45, "40 pieces", "20 pieces"],
    ["Zaki Salad", 48, 27, "Serves 10", "Serves 5"],
    ["Buttered Basmati Rice", 48, 27, "Serves 10", "Serves 5"],
    ["Pita Bread", 10, 5, "10 pieces", "5 pieces"],
    ["Hummus", 80, 42, "Serves 10", "Serves 5"],
    ["Baba Ganoush", 80, 42, "Serves 10", "Serves 5"],
    ["Tzatziki", 80, 42, "Serves 10", "Serves 5"],
    ["Spicy Feta", 95, 50, "Serves 10", "Serves 5"],
    ["Stuffed Grape Leaves", 50, 28, "40 pieces", "20 pieces"],
    ["Walnut Baklava", 70, 38, "20 pieces", "10 pieces"],
  ]);
  expect(price("pita-bread", "piece")).toBe(1);
});

test("Obsolete products and buffet packages are gone", () => {
  const names = cateringProducts.map((p) => p.name).join("|");
  expect(names).not.toMatch(/Pita Chips|Pita & Sauces|Package|Box/);
});

test("Veggie Platter needs exactly two approved appetizers and costs $20 whatever is chosen", () => {
  expect(resolveLine("veggie-platter:each", 1)).toBe(null);
  expect(resolveLine("veggie-platter:each:0", 1)).toBe(null);
  expect(resolveLine(`veggie-platter:each:0+${veggiePlatterAppetizers.length}`, 1)).toBe(null);
  const l = resolveLine(lineId("veggie-platter", "each", [3, 0]), 2);
  expect(l).toMatchObject({ variation: "Hummus + Spicy Feta", unitPrice: 20, total: 40 });
});

test("Individual meals and trays combine in one order", () => {
  const cart = { "zaki-chicken-bowl:each": 6, "chicken-shawarma:chips": 4, "tray-hummus:half": 1, "tray-walnut-baklava:full": 1 };
  expect(foodSubtotal(cart)).toBe(102 + 60 + 42 + 70);
});

test("Unknown products, options and quantities never enter an order", () => {
  expect(resolveLine("tray-hummus:giant", 1)).toBe(null);
  expect(resolveLine("free-lunch:full", 1)).toBe(null);
  expect(resolveLine("tray-hummus:full", 0)).toBe(null);
  expect(setLineQuantity({ "tray-hummus:full": 2 }, "tray-hummus:full", 0)).toEqual({});
});

test("The only minimum is $200 of food; any positive number of guests may order", () => {
  expect(orderBlockers({ cart: { "zaki-chicken-bowl:each": 10, "pita-bread:full": 1 } })).toEqual(["Add $20.00 more to meet our $200 minimum catering order."]);
  expect(quoteBlockers(valid({ guests: 4, cart: { "tray-grilled-chicken:full": 2 } }), now)).toEqual([]);
  expect(quoteBlockers(valid({ guests: 1 }), now)).toEqual([]);
  expect(quoteBlockers(valid({ guests: 40, cart: { "tray-grilled-chicken:full": 1, "tray-falafel:full": 1 } }), now)).toEqual(["Add $10.00 more to meet our $200 minimum catering order."]);
  expect(quoteBlockers(valid({ guests: 0 }), now)).toEqual(["Enter the number of guests."]);
  expect(emptyQuoteRequest().guests).toBe(0);
  expect(minimumShortfall({ "tray-grilled-chicken:full": 1, "tray-lamb-gyro:half": 1 })).toBe(30);
  expect(shortfallMessage(35)).toBe("Add $35.00 more to meet our $200 minimum catering order.");
});

test("Warming kits never count toward the $200 food minimum", () => {
  const r = valid({ cart: { "tray-grilled-chicken:full": 1, "tray-falafel:full": 1 }, warmingKits: 3 });
  expect(quoteBlockers(r, now)).toEqual(["Add $10.00 more to meet our $200 minimum catering order."]);
  expect(computeQuote(r, null).equipment).toBe(45);
});

test("Delivery fees follow the approved distance table", () => {
  const fee = (m) => deliveryFeeFor(m);
  expect([0.5, 5, 5.1, 10, 10.1, 15, 15.1, 20].map((m) => fee(m).fee)).toEqual([35, 35, 45, 45, 55, 55, 65, 65]);
  expect(fee(20.1).status).toBe("custom");
  expect(fee(null).status).toBe("pending");
});

test("Pickup has no delivery charge; unverified delivery stays pending and adds nothing", () => {
  expect(computeQuote(valid(), null)).toMatchObject({ delivery: { kind: "pickup" }, food: 220, serviceCharge: 39.6, estimatedTotal: 259.6 });
  const d = computeQuote(valid({ service: "delivery" }), null);
  expect(d.estimatedTotal).toBe(259.6);
  expect(d.pending).toContain("Delivery fee pending confirmation");
  expect(computeQuote(valid({ service: "delivery" }), 7).estimatedTotal).toBe(304.6);
  expect(computeQuote(valid({ service: "staffed" }), 3).pending).toContain("Staffed catering service: quoted separately");
});

test("18% catering service charge applies to every order meeting the $200 food minimum, on the food subtotal only", () => {
  const cart = { "tray-grilled-chicken:full": 2 };
  for (const guests of [1, 6, 10, 250]) for (const service of ["pickup", "delivery", "staffed"]) expect(computeQuote(valid({ guests, service, cart }), 7).serviceCharge).toBe(39.6);
  expect(computeQuote(valid({ cart, warmingKits: 4, service: "delivery" }), 18).serviceCharge).toBe(39.6); // kits and delivery are never charged on
  expect(computeQuote(valid({ cart: { "tray-grilled-chicken:full": 1 } }), null).serviceCharge).toBe(0); // below the minimum no quotation is issued
  expect(cateringQuoteConfig.serviceCharge.label).toBe("Catering Service Charge (18%)");
  const q = computeQuote(valid({ guests: 12, cart: { "tray-hummus:half": 1, "tray-baba-ganoush:half": 1, "tray-basmati-rice:half": 1, "tray-grape-leaves:half": 1, "tray-falafel:full": 1, "tray-zaki-salad:half": 1 } }), null);
  expect(q.food).toBe(246);
  expect(q.serviceCharge).toBe(44.28);
  expect(q.estimatedTotal).toBe(290.28);
});

test("Owner's example ZQ-261216-BYPT: $288.00 food for 5 guests on pickup totals $339.84", () => {
  const q = computeQuote(valid({ guests: 5, service: "pickup", cart: { "zaki-chicken-bowl:each": 2, "falafel-bowl:each": 2, "tray-grilled-chicken:full": 1, "tray-lamb-gyro:full": 1 } }), null);
  expect(q).toMatchObject({ food: 288, serviceCharge: 51.84, delivery: { kind: "pickup" }, estimatedTotal: 339.84, deposit: 169.92 });
});

test("50% deposit only when the order exceeds $300; sales tax is never guessed", () => {
  expect(computeQuote(valid({ cart: { "tray-grilled-chicken:full": 2, "tray-falafel:full": 1 } }), null)).toMatchObject({ estimatedTotal: 354, deposit: 177, tax: null });
  expect(computeQuote(valid(), null)).toMatchObject({ estimatedTotal: 259.6, deposit: null });
  expect(computeQuote(valid({ cart: { "tray-grilled-chicken:full": 2, "tray-falafel:full": 1 }, warmingKits: 1 }), null)).toMatchObject({ estimatedTotal: 369, deposit: 184.5 });
});

test("Same-day requests are accepted for future times; only past dates and times are refused", () => {
  const at = (eventDate, eventTime, guests = 25) => quoteBlockers(valid({ eventDate, eventTime, guests }), now); // now = Dec 16, noon in Columbus, a holiday-period date
  expect(at("2026-12-16", "12:01")).toEqual([]);
  expect(at("2026-12-16", "18:00")).toEqual([]);
  expect(at("2026-12-16", "12:00")).toEqual(["The event date and time must be in the future."]);
  expect(at("2026-12-15", "18:00")).toEqual(["The event date and time must be in the future."]);
  expect(eventInstant("2026-07-01", "12:00")).toBe(Date.parse("2026-07-01T16:00:00Z"));
});

test("Service details and customer details are required", () => {
  expect(quoteBlockers(valid({ pickupLocation: "" }), now)).toEqual(["Choose a pickup location."]);
  expect(quoteBlockers(valid({ service: "delivery" }), now)).toContain("Delivery address is required.");
  expect(quoteBlockers(valid({ service: "staffed" }), now)).toContain("Event address is required.");
  expect(quoteBlockers(valid({ disposables: null }), now)).toEqual(["Tell us whether you would like complimentary disposables."]);
  expect(quoteBlockers(valid({ customer: { name: "", company: "", email: "nope", phone: "12" } }), now)).toEqual(["Full name is required.", "A valid email address is required.", "A valid telephone number is required."]);
});

test("Server input never accepts client-supplied prices or totals", () => {
  const parsed = quoteRequestSchema.parse({ ...valid(), unitPrice: 1, estimatedTotal: 5, cart: { "tray-grilled-chicken:full": 2 } });
  expect(Object.keys(parsed)).not.toContain("estimatedTotal");
  expect(computeQuote(parsed, null).food).toBe(220);
});
