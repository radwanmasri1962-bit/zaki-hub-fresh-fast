import { expect, test } from "bun:test";
import { computeQuote, emptyQuoteRequest } from "./catering-quote";
import { quotationEmails } from "./catering-quotation-emails";

const request = (patch = {}) => ({
  ...emptyQuoteRequest(), cart: { "tray-hummus:half": 1, "tray-falafel:full": 2 }, eventDate: "2026-12-21", eventTime: "18:40",
  customer: { name: "Jane Doe", company: "", email: "jane@example.com", phone: "614-555-0100" }, ...patch,
});
const emails = (r) => quotationEmails({ reference: "ZQ-261216-ABCD", createdAt: "2026-12-16T18:00:00Z", request: r, quote: computeQuote(r) });

test("The customer email presents a preliminary quotation and says the catering team will be in touch", () => {
  const { customer } = emails(request({ guests: 6 }));
  expect(customer.to).toBe("jane@example.com");
  expect(customer.replyTo).toBe("radwan@jaraai.co");
  expect(customer.subject).toBe("Your Zaki Preliminary Catering Quotation \u2013 Monday, December 21, 2026");
  expect(customer.text).toContain("Hi Jane,");
  expect(customer.text).toContain("preliminary catering quotation is attached");
  expect(customer.text).toContain("Our catering team will contact you personally");
  expect(customer.text).toContain("Estimated guests: 6");
  expect(customer.text).toContain("Estimated Food Subtotal: $202.00");
});

test("The management email goes to the catering inbox with the complete customer and event details", () => {
  const { internal } = emails(request({ guests: 30, service: "delivery", address: "1739 N High St, Columbus", notes: "Nut allergy", customer: { name: "Jane Doe", company: "Acme", email: "jane@example.com", phone: "614-555-0100" } }));
  expect(internal.to).toBe("radwan@jaraai.co");
  expect(internal.replyTo).toBe("jane@example.com");
  expect(internal.subject).toBe("New Catering Inquiry | Jane Doe | Monday, December 21, 2026");
  for (const line of ["Reference: ZQ-261216-ABCD", "Customer: Jane Doe", "Company: Acme", "Email: jane@example.com", "Telephone: 614-555-0100",
    "Event date and time: Monday, December 21, 2026 at 6:40 PM", "Estimated guests: 30", "Preference: Delivery", "Event address: 1739 N High St, Columbus",
    "Special requests: Nut allergy", "Estimated Food Subtotal: $202.00"]) expect(internal.text).toContain(line);
});

test("Details the customer left out are not shown as empty lines", () => {
  const { customer, internal } = emails(request());
  expect(customer.text).not.toMatch(/guests|Preference|Event address/);
  expect(internal.text).not.toMatch(/Company:|guests|Preference|Event address|Special requests/);
});

test("Neither email mentions amounts for delivery, service charge, tax, deposit or a payable total", () => {
  const { customer, internal } = emails(request({ service: "delivery", guests: 40 }));
  expect(customer.html + customer.text + internal.html + internal.text).not.toMatch(/deposit|service charge|sales tax|delivery fee|grand total|quotation total/i);
});

test("Neither email body repeats the itemized order", () => {
  const { customer, internal } = emails(request());
  expect(customer.html + customer.text + internal.html + internal.text).not.toMatch(/Hummus|Falafel|tray/i);
});

test("Customer-typed text cannot inject markup into the email", () => {
  const { internal } = emails(request({ notes: "<b>Party</b>" }));
  expect(internal.html).not.toContain("<b>Party</b>");
});
