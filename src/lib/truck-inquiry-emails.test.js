import { expect, test } from "bun:test";
import { truckInquirySchema } from "./truck-inquiry";
import { truckInquiryEmails } from "./truck-inquiry-emails";

const inquiry = (patch = {}) => truckInquirySchema.parse({
  name: "Jane Doe", company: "Acme", email: "jane@example.com", phone: "614-555-0100", eventDate: "2027-05-15", eventTime: "17:30",
  address: "100 Main St, Columbus", guests: "150", eventType: "Festival", notes: "Vegetarian options please", ...patch,
});

test("The team email carries every submitted detail to the catering inbox with the required subject", () => {
  const { internal } = truckInquiryEmails(inquiry());
  expect(internal.to).toBe("radwan@jaraai.co");
  expect(internal.replyTo).toBe("jane@example.com");
  expect(internal.subject).toBe("New Zaki Food Truck Booking Inquiry \u2013 Jane Doe");
  for (const value of ["Jane Doe", "Acme", "jane@example.com", "614-555-0100", "Saturday, May 15, 2027", "5:30 PM", "100 Main St, Columbus", "150", "Festival", "Vegetarian options please"])
    expect(internal.text).toContain(value);
});

test("The customer email acknowledges receipt without confirming availability or a booking", () => {
  const { customer } = truckInquiryEmails(inquiry());
  expect(customer.to).toBe("jane@example.com");
  expect(customer.replyTo).toBe("radwan@jaraai.co");
  expect(customer.text).toContain("Hi Jane,");
  expect(customer.text).toContain("Your food truck inquiry has been received.");
  expect(customer.text).toContain("not a booking confirmation");
  expect(customer.text).not.toContain("radwan@jaraai.co");
});

test("Optional details left blank are omitted and typed text cannot inject markup", () => {
  const { internal } = truckInquiryEmails(inquiry({ company: "", eventTime: "", notes: "<b>Party</b>" }));
  expect(internal.text).not.toContain("Company or organization");
  expect(internal.text).not.toContain("Event time");
  expect(internal.html).not.toContain("<b>Party</b>");
});

test("Name, email, phone and event date are required", () => {
  expect(truckInquirySchema.safeParse({ name: "", email: "x", phone: "1", eventDate: "" }).success).toBe(false);
  expect(truckInquirySchema.safeParse({ name: "Jane", email: "jane@example.com", phone: "6145550100", eventDate: "2027-05-15" }).success).toBe(true);
});
