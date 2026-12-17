import { expect, test } from "bun:test";
import { cateringProducts, veggiePlatterAppetizers } from "../data/catering";
import {
  computeQuote, emptyQuoteRequest, eventInstant, foodSubtotal, importantInformation, lineId, quoteBlockers,
  quoteLines, quoteRequestSchema, resolveLine, setLineQuantity, subtotalLabel,
} from "./catering-quote";

const price = (id, opt) => cateringProducts.find((p) => p.id === id).options.find((o) => o.id === opt).price;
const now = new Date("2026-12-16T17:00:00Z"); // noon in Columbus
const valid = (patch = {}) => ({
  ...emptyQuoteRequest(), cart: { "tray-grilled-chicken:full": 2 }, eventDate: "2026-12-21", eventTime: "12:00",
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

test("Any order with at least one item may be submitted: no minimum value, quantity or guest count", () => {
  expect(quoteBlockers(valid({ cart: { "pita-bread:piece": 1 } }), now)).toEqual([]); // $1.00
  expect(quoteBlockers(valid({ cart: { "zaki-chicken-bowl:each": 1 } }), now)).toEqual([]);
  expect(quoteBlockers(valid({ cart: { "tray-grilled-chicken:full": 40, "tray-lamb-gyro:full": 40 } }), now)).toEqual([]);
  for (const guests of [0, 1, 4, 500]) expect(quoteBlockers(valid({ guests }), now)).toEqual([]);
  expect(quoteBlockers(valid({ cart: {} }), now)).toEqual(["Select at least one catering item."]);
});

test("Only the selected food is calculated: no delivery, service charge, tax, deposit or payable total", () => {
  const q = computeQuote(valid({ service: "delivery", address: "1739 N High St, Columbus, OH 43210", guests: 12, cart: { "zaki-chicken-bowl:each": 2, "falafel-bowl:each": 2, "tray-grilled-chicken:full": 1, "tray-lamb-gyro:full": 1 } }));
  expect(Object.keys(q).sort()).toEqual(["food", "lines"]);
  expect(q.food).toBe(288);
  expect(computeQuote(valid({ cart: { "pita-bread:piece": 3 } })).food).toBe(3);
  expect(subtotalLabel).toBe("Estimated Food Subtotal");
});

test("The fine print is the owner's approved wording", () => {
  expect(importantInformation.title).toBe("Important Information");
  expect(importantInformation.paragraphs).toEqual([
    "This preliminary quotation is based on your selected menu items and quantities and is provided for estimation purposes only. Final pricing and arrangements are subject to confirmation based on the number of guests, event requirements, location, delivery distance and availability.",
    "Applicable sales tax, an 18% service charge, delivery charges and any additional services or equipment requirements will be confirmed in the final quotation.",
    "Our catering team will contact you personally to review your requirements, finalize your arrangements and confirm any applicable payment or deposit terms.",
    "Submission of this inquiry does not constitute a confirmed booking or payment commitment.",
  ]);
});

test("Same-day requests are accepted for future times; only past dates and times are refused", () => {
  const at = (eventDate, eventTime) => quoteBlockers(valid({ eventDate, eventTime }), now); // now = Dec 16, noon in Columbus
  expect(at("2026-12-16", "12:01")).toEqual([]);
  expect(at("2026-12-16", "18:00")).toEqual([]);
  expect(at("2026-12-16", "12:00")).toEqual(["The event date and time must be in the future."]);
  expect(at("2026-12-15", "18:00")).toEqual(["The event date and time must be in the future."]);
  expect(eventInstant("2026-07-01", "12:00")).toBe(Date.parse("2026-07-01T16:00:00Z"));
});

test("Name, email, telephone, event date and time are required; guests, address, preference and requests are optional", () => {
  expect(quoteBlockers(valid({ customer: { name: "", company: "", email: "nope", phone: "12" } }), now)).toEqual(["Full name is required.", "A valid email address is required.", "A valid telephone number is required."]);
  expect(quoteBlockers(valid({ eventDate: "", eventTime: "" }), now)).toEqual(["Choose an event date.", "Choose an event time."]);
  expect(quoteBlockers(valid({ guests: 0, service: null, address: "", notes: "" }), now)).toEqual([]);
  expect(quoteRequestSchema.safeParse(valid()).success).toBe(true);
  expect(quoteRequestSchema.safeParse(valid({ service: "delivery", address: "Somewhere in Dublin", guests: 30 })).success).toBe(true);
});

test("Server input never accepts client-supplied prices or totals", () => {
  const parsed = quoteRequestSchema.parse({ ...valid(), unitPrice: 1, estimatedTotal: 5, cart: { "tray-grilled-chicken:full": 2 } });
  expect(Object.keys(parsed)).not.toContain("estimatedTotal");
  expect(computeQuote(parsed).food).toBe(220);
});
