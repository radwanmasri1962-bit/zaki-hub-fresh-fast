/**
 * Editable delivery pricing configuration (proposed — final commercial approval required before publishing).
 * Distances are verified one-way driving miles from the dispatch location; never straight-line or estimated.
 */
export const cateringDispatch = {
  name: "Zaki at Budd Dairy Food Hall",
  street: "1086 N. 4th St.",
  cityStateZip: "Columbus, OH 43201",
};

export type DeliveryZone = { id: string; label: string; maxMiles: number; minimumFood: number; fees: { minGuests: number; fee: number }[] };

/** fees: highest matching minGuests wins. */
export const deliveryZones: DeliveryZone[] = [
  { id: "zone-5", label: "Up to 5 miles", maxMiles: 5, minimumFood: 100, fees: [{ minGuests: 10, fee: 25 }, { minGuests: 20, fee: 20 }, { minGuests: 50, fee: 15 }] },
  { id: "zone-10", label: "Over 5 to 10 miles", maxMiles: 10, minimumFood: 125, fees: [{ minGuests: 10, fee: 30 }, { minGuests: 20, fee: 25 }, { minGuests: 50, fee: 20 }] },
  { id: "zone-15", label: "Over 10 to 15 miles", maxMiles: 15, minimumFood: 150, fees: [{ minGuests: 10, fee: 35 }, { minGuests: 20, fee: 30 }, { minGuests: 50, fee: 25 }] },
  { id: "zone-20", label: "Over 15 to 20 miles", maxMiles: 20, minimumFood: 200, fees: [{ minGuests: 10, fee: 45 }, { minGuests: 20, fee: 40 }, { minGuests: 50, fee: 35 }] },
];
export const customQuoteAboveMiles = 20;

export type DeliveryQuote =
  | { status: "pickup"; fee: 0 }
  | { status: "unverified" }
  | { status: "custom-quote"; miles: number }
  | { status: "quoted"; miles: number; zone: DeliveryZone; fee: number; minimumFood: number; meetsMinimum: boolean; shortBy: number };

export function deliveryQuote(input: { fulfillment: "delivery" | "pickup"; miles: number | null; guests: number; foodSubtotal: number }): DeliveryQuote {
  if (input.fulfillment === "pickup") return { status: "pickup", fee: 0 };
  if (input.miles == null || !Number.isFinite(input.miles) || input.miles < 0) return { status: "unverified" };
  if (input.miles > customQuoteAboveMiles) return { status: "custom-quote", miles: input.miles };
  const zone = deliveryZones.find((z) => input.miles! <= z.maxMiles)!;
  const tier = [...zone.fees].reverse().find((t) => input.guests >= t.minGuests) ?? zone.fees[0]!;
  const shortBy = Math.max(0, Math.round((zone.minimumFood - input.foodSubtotal) * 100) / 100);
  return { status: "quoted", miles: input.miles, zone, fee: tier.fee, minimumFood: zone.minimumFood, meetsMinimum: shortBy === 0, shortBy };
}

export const metersToMiles = (m: number) => Math.round((m / 1609.344) * 10) / 10;

export const eventTypes = [
  "Office Lunch", "Corporate Event", "Business Meeting", "Training or Conference", "Birthday", "Wedding",
  "Graduation", "Family Celebration", "Community Gathering", "Street Festival", "Private Party", "Other",
] as const;

export const serviceOptions = [
  { id: "drop-off", title: "Delivery & Drop-off", description: "Food delivered to the designated customer location." },
  { id: "buffet-setup", title: "Delivery & Buffet Setup", description: "Food delivered and arranged at the customer's designated buffet area." },
  { id: "full-staffed", title: "Full Staffed Catering Service", description: "Delivery, setup, professional catering staff, service and cleanup." },
] as const;
export type ServiceId = (typeof serviceOptions)[number]["id"];
/** Service charges are not yet approved: null means "Subject to Confirmation", never zero. */
export const serviceCharges: Record<ServiceId, number | null> = { "drop-off": null, "buffet-setup": null, "full-staffed": null };
