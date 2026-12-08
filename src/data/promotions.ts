import doordashLogo from "@/assets/doordash-logo.png.asset.json";
import uberEatsLogo from "@/assets/uber-eats-logo.png.asset.json";
import chickenKebabPlate from "@/assets/chicken-kebab-plate-promo.png.asset.json";

/**
 * Delivery partners shown on the homepage.
 * Ordering URLs and location selection are configured separately, so every
 * entry ships with `url: null` and renders as a static brand mark until the
 * verified ordering destination for that partner is supplied.
 */
export type DeliveryPartner = {
  id: "uber-eats" | "doordash";
  name: string;
  logo: string;
  alt: string;
  url: string | null;
};

export const deliveryPartners: DeliveryPartner[] = [
  { id: "uber-eats", name: "Uber Eats", logo: uberEatsLogo.url, alt: "Uber Eats logo", url: null },
  { id: "doordash", name: "DoorDash", logo: doordashLogo.url, alt: "DoorDash logo", url: null },
];

/** Limited-time Worthington promotion shown under the delivery partner marks. */
export const chickenKebabPromotion = {
  name: "Chicken Kebab Plate",
  label: "Limited Time Offer",
  price: "$26.00",
  locationNote: "Exclusively available at our Worthington location.",
  image: chickenKebabPlate.url,
  alt: "Chef Hamza Awwad presenting the Zaki Chicken Kebab Plate with flame-grilled chicken, fragrant rice, grilled vegetables, hummus and pita",
};
