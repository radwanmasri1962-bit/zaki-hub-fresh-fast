import { expect, test } from "bun:test";
import { computeQuote, emptyQuoteRequest } from "./catering-quote";
import { isVegetarianOrder, quotationContent } from "./catering-quotation-doc";
import { renderQuotationPdf } from "./catering-quotation-pdf";

const request = (patch = {}) => ({
  ...emptyQuoteRequest(), cart: { "tray-hummus:half": 1, "tray-falafel:full": 2 }, guests: 6, eventDate: "2026-12-21", eventTime: "18:40",
  service: "pickup", pickupLocation: "worthington", disposables: "no",
  customer: { name: "Jane Doe", company: "", email: "jane@example.com", phone: "614-555-0100" }, ...patch,
});
const content = (r, miles = null) => quotationContent({ reference: "ZQ-261216-ABCD", createdAt: "2026-12-16T18:00:00Z", request: r, quote: computeQuote(r, miles) });
const everything = (c) => JSON.stringify(c);

test("Every new quotation is Pending Confirmation and carries only this customer's details", () => {
  const c = content(request());
  expect(c.meta).toEqual([["Reference", "ZQ-261216-ABCD"], ["Quote date", "December 16, 2026"], ["Event date", "December 21, 2026"], ["Status", "Pending Confirmation"]]);
  expect(c.preparedFor).toEqual(["Jane Doe", "jane@example.com", "614-555-0100"]);
  expect(c.event).toEqual(["Catering Order", "Monday, December 21, 2026 \u2022 6:40 PM", "6 guests | Customer Pickup", "Zaki Worthington"]);
  expect(everything(c)).not.toMatch(/Gallaugher|Green Team|Confirmed by customer|Zelle|Christmas|Holidays|exempt|#113|Linworth/);
});

test("Worthington pickup prints the current address with Unit 108", () => {
  expect(content(request()).service.lines[1].text).toBe("2245 W. Dublin-Granville Rd., Unit 108, Columbus, OH 43085");
});

test("The vegetarian designation appears only when every food item is vegetarian", () => {
  expect(content(request()).vegetarian).toEqual({ title: "100% VEGETARIAN ORDER", line: "Freshly prepared for 6 guests." });
  expect(content(request({ cart: { "tray-hummus:half": 1, "tray-falafel:full": 1, "tray-grilled-chicken:full": 1 } })).vegetarian).toBe(null);
  expect(isVegetarianOrder([])).toBe(false);
});

test("Quotation figures are the order summary's figures, and an unverified tax labels the total as estimated", () => {
  const r = request({ guests: 12, service: "delivery", warmingKits: 2, address: { street: "1739 N High St", unit: "", city: "Columbus", state: "OH", zip: "43210" }, cart: { "tray-grilled-chicken:full": 2, "veggie-gyro:chips": 4 } });
  const q = computeQuote(r, 1.3);
  const c = content(r, 1.3);
  expect(q).toMatchObject({ food: 280, equipment: 30, serviceCharge: 50.4, estimatedTotal: 395.4, deposit: 197.7 });
  expect(c.rows).toEqual([
    { item: "Veggie Gyro - Wrap with Stacy's Pita Chips", qty: "4", unit: "$15.00", amount: "$60.00" },
    { item: "Grilled Chicken (serves 10)", qty: "2 full-size trays", unit: "$110.00", amount: "$220.00" },
    { item: "Disposable Warming Kit - rack, water pan and fuel", qty: "2", unit: "$15.00", amount: "$30.00" },
  ]);
  expect(c.summary).toEqual([["Catering food subtotal", "$280.00"], ["Catering Service Charge (18%)", "$50.40"], ["Warming kits (2)", "$30.00"], ["Delivery (1.3 mi)", "$35.00"], ["Sales tax", "To be confirmed"]]);
  expect([c.totalLabel, c.total, c.deposit]).toEqual(["ESTIMATED TOTAL", "$395.40", ["Deposit to confirm (50%)", "$197.70"]]);
});

test("The quotation is a real A4 PDF that grows to more pages for long orders and survives unusual characters", async () => {
  const short = await renderQuotationPdf(content(request({ notes: "Sesame allergy \u2014 \u0634\u0643\u0631\u0627 \ud83d\ude0a" })));
  expect(new TextDecoder().decode(short.slice(0, 5))).toBe("%PDF-");
  const { PDFDocument } = await import("pdf-lib");
  const one = await PDFDocument.load(short);
  expect(one.getPageCount()).toBe(1);
  expect(one.getPage(0).getSize()).toEqual({ width: 595.28, height: 841.89 });
  const { cateringProducts } = await import("../data/catering");
  const cart = {};
  for (const p of cateringProducts) for (const o of p.options) cart[p.choose ? `${p.id}:${o.id}:0+3` : `${p.id}:${o.id}`] = 2;
  const long = await PDFDocument.load(await renderQuotationPdf(content(request({ cart }))));
  expect(long.getPageCount()).toBe(2);
});
