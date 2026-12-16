import { expect, test } from "bun:test";
import { computeQuote, emptyQuoteRequest } from "./catering-quote";
import { quotationEmails } from "./catering-quotation-emails";

const request = (patch = {}) => ({
  ...emptyQuoteRequest(), cart: { "tray-hummus:half": 1, "tray-falafel:full": 2 }, guests: 6, eventDate: "2026-12-21", eventTime: "18:40",
  service: "pickup", pickupLocation: "worthington", disposables: "no",
  customer: { name: "Jane Doe", company: "", email: "jane@example.com", phone: "614-555-0100" }, ...patch,
});
const emails = (r) => quotationEmails({ reference: "ZQ-261216-ABCD", createdAt: "2026-12-16T18:00:00Z", request: r, quote: computeQuote(r, null) });

test("The customer email goes to the customer, with replies going to the catering inbox", () => {
  const { customer } = emails(request());
  expect(customer.to).toBe("jane@example.com");
  expect(customer.replyTo).toBe("radwan@jaraai.co");
  expect(customer.subject).toBe("Your Zaki Catering Quotation \u2013 Monday, December 21, 2026");
  expect(customer.text).toContain("Hi Jane,");
  expect(customer.text).toContain("Number of guests: 6");
  expect(customer.text).toContain("Location: Zaki Worthington, 2245 W. Dublin-Granville Rd., Unit 108, Columbus, OH 43085");
});

test("The internal email goes to the catering inbox, with replies going to the customer", () => {
  const r = request();
  const { internal } = emails(r);
  expect(internal.to).toBe("radwan@jaraai.co");
  expect(internal.replyTo).toBe("jane@example.com");
  expect(internal.subject).toBe("New Catering Request | Jane Doe | Monday, December 21, 2026");
  expect(internal.text).toContain("Quotation reference: ZQ-261216-ABCD");
  expect(internal.text).toContain(`Estimated quotation total: $${computeQuote(r, null).estimatedTotal.toFixed(2)}`);
});

test("Details the customer left out are not shown as empty lines", () => {
  const { customer, internal } = emails(request());
  expect(customer.text).not.toMatch(/^Event:/m);
  expect(internal.text).not.toContain("Company:");
  expect(emails(request({ eventName: "Team Lunch" })).customer.text).toContain("Event: Team Lunch");
});

test("Neither email body repeats the itemized order", () => {
  const { customer, internal } = emails(request());
  expect(customer.html + customer.text + internal.html + internal.text).not.toMatch(/Hummus|Falafel|tray/i);
});

test("Customer-typed text cannot inject markup into the email", () => {
  const { customer } = emails(request({ eventName: "<b>Party</b>" }));
  expect(customer.html).not.toContain("<b>Party</b>");
});
