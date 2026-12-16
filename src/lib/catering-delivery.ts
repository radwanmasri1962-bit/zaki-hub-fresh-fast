/**
 * Delivery settings managed by Zaki: change the dispatch location or the fee table here only.
 * Distances are verified one-way driving miles from the dispatch location; never straight-line or estimated.
 */
export const cateringDispatch = {
  name: "Zaki at Budd Dairy Food Hall",
  street: "1086 N. 4th St.",
  cityStateZip: "Columbus, OH 43201",
};

export const deliveryTiers = [
  { label: "Up to 5 miles", maxMiles: 5, fee: 35 },
  { label: "Over 5 to 10 miles", maxMiles: 10, fee: 45 },
  { label: "Over 10 to 15 miles", maxMiles: 15, fee: 55 },
  { label: "Over 15 to 20 miles", maxMiles: 20, fee: 65 },
] as const;

export type DeliveryFee =
  | { status: "quoted"; miles: number; fee: number; label: string }
  | { status: "custom"; miles: number }
  | { status: "pending" };

/** No verified distance means no fee: the charge stays pending, never invented. */
export function deliveryFeeFor(miles: number | null): DeliveryFee {
  if (miles == null || !Number.isFinite(miles) || miles < 0) return { status: "pending" };
  const tier = deliveryTiers.find((t) => miles <= t.maxMiles);
  return tier ? { status: "quoted", miles, fee: tier.fee, label: tier.label } : { status: "custom", miles };
}
