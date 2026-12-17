import { expect, test } from "bun:test";
import { computeQuote, emptyQuoteRequest, importantInformation } from "./catering-quote";
import { isVegetarianOrder, quotationContent } from "./catering-quotation-doc";
import { renderQuotationPdf } from "./catering-quotation-pdf";

const request = (patch = {}) => ({
  ...emptyQuoteRequest(), cart: { "tray-hummus:half": 1, "tray-falafel:full": 2 }, eventDate: "2026-12-21", eventTime: "18:40",
  customer: { name: "Jane Doe", company: "", email: "jane@example.com", phone: "614-555-0100" }, ...patch,
});
const content = (r) => quotationContent({ reference: "ZQ-261216-ABCD", createdAt: "2026-12-16T18:00:00Z", request: r, quote: computeQuote(r) });
const everything = (c) => JSON.stringify(c);

test("The document is a Preliminary Catering Quotation carrying only this customer's details", () => {
  const c = content(request());
  expect(c.title).toBe("PRELIMINARY CATERING QUOTATION");
  expect(c.meta).toEqual([["Reference", "ZQ-261216-ABCD"], ["Quote date", "December 16, 2026"], ["Event date", "December 21, 2026"], ["Status", "Pending Confirmation"]]);
  expect(c.preparedFor).toEqual(["Jane Doe", "jane@example.com", "614-555-0100"]);
  expect(c.event).toEqual(["Catering Inquiry", "Monday, December 21, 2026 \u2022 6:40 PM"]);
  expect(everything(c)).not.toMatch(/Gallaugher|Green Team|Confirmed by customer|Zelle|Christmas|Holidays|exempt|#113|Linworth/);
});

test("Optional event details are printed only when the customer gave them", () => {
  const c = content(request({ guests: 12, service: "delivery", address: "1739 N High St, Columbus, OH 43210", notes: "Sesame allergy" }));
  expect(c.event).toEqual(["Catering Inquiry", "Monday, December 21, 2026 \u2022 6:40 PM", "12 guests | Delivery preferred", "1739 N High St, Columbus, OH 43210"]);
  expect(c.notes[0]).toBe("Special requests: Sesame allergy");
});

test("The vegetarian designation appears only when every food item is vegetarian", () => {
  expect(content(request({ guests: 6 })).vegetarian).toEqual({ title: "100% VEGETARIAN ORDER", line: "Freshly prepared for 6 guests." });
  expect(content(request({ cart: { "tray-hummus:half": 1, "tray-falafel:full": 1, "tray-grilled-chicken:full": 1 } })).vegetarian).toBe(null);
  expect(isVegetarianOrder([])).toBe(false);
});

test("The only figure is the Estimated Food Subtotal: items, quantities and unit prices, nothing else", () => {
  const r = request({ guests: 12, service: "delivery", address: "1739 N High St, Columbus, OH 43210", cart: { "tray-grilled-chicken:full": 2, "veggie-gyro:chips": 4 } });
  const c = content(r);
  expect(c.rows).toEqual([
    { item: "Veggie Gyro - Wrap with Stacy's Pita Chips", qty: "4", unit: "$15.00", amount: "$60.00" },
    { item: "Grilled Chicken (serves 10)", qty: "2 full-size trays", unit: "$110.00", amount: "$220.00" },
  ]);
  expect([c.totalLabel, c.total]).toEqual(["ESTIMATED FOOD SUBTOTAL", "$280.00"]);
  expect(c.important).toEqual(importantInformation);
  // Charges are named only inside the approved fine print, never as amounts or lines of their own.
  const { important, ...rest } = c;
  expect(everything(rest)).not.toMatch(/grand total|deposit|service charge|sales tax|delivery fee|warming|payment|\$35|\$50\.40/i);
});

test("The quotation is a real A4 PDF for small and large orders and survives unusual characters", async () => {
  const short = await renderQuotationPdf(content(request({ cart: { "pita-bread:piece": 1 }, notes: "Sesame allergy \u2014 \u0634\u0643\u0631\u0627 \ud83d\ude0a" })));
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
