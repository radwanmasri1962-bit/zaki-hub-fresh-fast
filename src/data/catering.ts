import boxedMealsImage from "@/assets/catering-bowls-wraps.jpeg.asset.json";
import traysImage from "@/assets/catering-trays.jpeg.asset.json";

export const cateringMenuPdf = "/catering/zaki-catering-menu.pdf";
export const cateringMenuPdfAvailable = false;

/** Occasions + food-truck section is parked for later placement at the bottom of the Catering page. */
export const CATERING_OCCASIONS_VISIBLE = false;

export const cateringStyles = [
  {
    id: "boxed-meals", title: "Individual Meals", priceLine: "From $13 per person.",
    description: "Choose from our signature bowls, pita wraps and vegetarian options. Individually packed and labeled.",
    button: "Choose Your Meals", image: boxedMealsImage.url,
    alt: "Individually boxed Zaki bowls and pita wraps with a bag of Stacy's pita chips.",
  },
  {
    id: "build-your-own-trays", title: "Build Your Own Spread", priceLine: "Full & Half Trays.",
    description: "Mix and match your favorite proteins, salads, sides, dips and desserts to create your perfect Mediterranean spread.",
    button: "Build Your Menu", image: traysImage.url,
    alt: "Catering trays of dips, rice, stuffed grape leaves, pita, baklava, grilled chicken, gyro and falafel.",
  },
] as const;

export const cateringContacts = [
  { name: "Radwan", phone: "614-270-6291", phoneHref: "tel:+16142706291" },
  { name: "Ahmed", phone: "614-377-1274", phoneHref: "tel:+16143771274" },
] as const;

import chickenBowlImg from "@/assets/boxed-chicken-bowl.png.asset.json";
import gyroBowlImg from "@/assets/boxed-gyro-bowl.png.asset.json";
import trayFetaImg from "@/assets/tray-creamy-roasted-pepper-feta-dip.png.asset.json";
import trayTzatzikiImg from "@/assets/tray-creamy-tzatziki-in-a-silver-tray.png.asset.json";
import traySaladImg from "@/assets/zaki-salad-catering-tray.jpeg.asset.json";
import trayHummusImg from "@/assets/hummus-catering-tray.png.asset.json";
import trayBabaGanoushImg from "@/assets/baba-ganoush-catering-tray.png.asset.json";
import trayGrapeLeavesImg from "@/assets/tray-glossy-dolmades-catering-tray.webp.asset.json";
import trayFalafelImg from "@/assets/tray-golden-falafel-tray-with-herb-topped-sauces.webp.asset.json";
import trayRiceImg from "@/assets/tray-golden-rice-in-foil-catering-tray.webp.asset.json";
import trayGyroImg from "@/assets/tray-gyro-meat-tray-with-tzatziki-cups.webp.asset.json";
import trayBaklavaImg from "@/assets/tray-golden-baklava-tray-with-pistachios.png.asset.json";
import trayChickenImg from "@/assets/tray-grilled-chicken-catering-pan-with-ranch-cups.png.asset.json";
import { menu } from "./menu";

/* ---------- Approved master catering menu: the single source for every catering price ---------- */
/** Approved restaurant-menu photograph for a dish, or null (a clean placeholder is shown). */
const menuPhoto = (name: string) => menu.flatMap((c) => c.items).find((i) => i.name === name)?.image ?? null;

export type CateringStyleId = (typeof cateringStyles)[number]["id"];
export type CateringGroupId = "bowls" | "wraps" | "proteins" | "salads-sides" | "dips" | "desserts";
export type CateringOption = { id: string; label: string; price: number; portion: string };
export type CateringProduct = {
  id: string; group: CateringGroupId; name: string; description: string; labels: string[];
  image: string | null; options: CateringOption[];
  /** Required selections that do not change the price (Veggie Platter appetizers). */
  choose?: { count: number; label: string; from: readonly string[] };
};

export const cateringGroups: Record<CateringStyleId, { id: CateringGroupId; label: string; note: string }[]> = {
  "boxed-meals": [
    { id: "bowls", label: "Bowls & Platters", note: "All bowls include premium basmati rice and a side salad (lettuce, tomatoes, cucumber, red onions, banana peppers, cucumber pickles and house vinaigrette). Every meal is packed and labeled separately." },
    { id: "wraps", label: "Pita Wraps", note: "All wraps come with lettuce, tomato, cucumber, peppers and onion. Individually wrapped and labeled. Pita chips are optional." },
  ],
  "build-your-own-trays": [
    { id: "proteins", label: "Proteins", note: "Sauce included. Full trays serve 10 guests, half trays serve 5." },
    { id: "salads-sides", label: "Salads & Sides", note: "Full trays serve 10 guests, half trays serve 5." },
    { id: "dips", label: "Dips & Appetizers", note: "All four dips include warm pita bread at no additional charge." },
    { id: "desserts", label: "Desserts", note: "" },
  ],
};

/** Appetizers a customer may choose two of for the Veggie Platter. */
export const veggiePlatterAppetizers = ["Hummus", "Baba Ganoush", "Tzatziki", "Spicy Feta", "Stuffed Grape Leaves"] as const;

const meal = (id: string, name: string, price: number, description: string, labels: string[], image: string | null): CateringProduct =>
  ({ id, group: "bowls", name, description, labels, image, options: [{ id: "each", label: "Individually boxed", price, portion: "1 meal" }] });

const wrap = (id: string, name: string, description: string, labels: string[]): CateringProduct => ({
  id, group: "wraps", name, description, labels, image: menuPhoto(name),
  options: [
    { id: "wrap", label: "Wrap Only", price: 13, portion: "1 wrap" },
    { id: "chips", label: "Wrap with Stacy's Pita Chips", price: 15, portion: "1 wrap + 1 bag of chips" },
  ],
});

/** Full and half tray prices are approved independently; neither is derived from the other. */
const tray = (id: string, group: CateringGroupId, name: string, description: string, labels: string[], image: string | null, full: [number, string], half: [number, string]): CateringProduct => ({
  id, group, name, description, labels, image,
  options: [
    { id: "full", label: "Full Tray", price: full[0], portion: full[1] },
    { id: "half", label: "Half Tray", price: half[0], portion: half[1] },
  ],
});
const serves: [string, string] = ["Serves 10", "Serves 5"];

const pitaBread = tray("pita-bread", "salads-sides", "Pita Bread", "Warm pita bread, $1 per piece. Order as many as you need.", ["Vegetarian"], menuPhoto("Extra Pita Bread"), [10, "10 pieces"], [5, "5 pieces"]);
pitaBread.options.push({ id: "piece", label: "Additional Piece", price: 1, portion: "1 piece" });

export const cateringProducts: CateringProduct[] = [
  meal("zaki-chicken-bowl", "Zaki Chicken Bowl", 17, "Marinated grilled chicken with house garlic sauce. Served over premium basmati rice with a side salad.", ["Halal", "Contains dairy"], chickenBowlImg.url),
  meal("gyro-bowl", "Gyro Bowl", 17, "Slow-roasted lamb and beef gyro with tzatziki. Served over premium basmati rice with a side salad.", ["Halal", "Contains dairy"], gyroBowlImg.url),
  meal("falafel-bowl", "Falafel Bowl", 17, "House-made falafel with house garlic sauce. Served over premium basmati rice with a side salad.", ["Vegetarian", "Contains dairy"], menuPhoto("Falafel Bowl")),
  { ...meal("veggie-platter", "Veggie Platter", 20, "Any 2 appetizers with a side salad and warm pita.", ["Vegetarian"], menuPhoto("Veggie Platter")), choose: { count: 2, label: "Appetizer", from: veggiePlatterAppetizers } },
  wrap("chicken-shawarma", "Chicken Shawarma", "Turmeric and paprika chicken with house garlic sauce.", ["Halal"]),
  wrap("gyro-the-hero", "Gyro the Hero", "Slow-roasted lamb and beef gyro with house garlic sauce.", ["Halal"]),
  wrap("chicken-gyro", "Chicken Gyro", "Grilled chicken tenderloins with tzatziki sauce.", ["Halal", "Contains dairy"]),
  wrap("revenge-of-the-falafel", "Revenge of the Falafel", "House falafel, hummus, parsley and cumin with house garlic sauce.", ["Vegetarian"]),
  wrap("veggie-gyro", "Veggie Gyro", "Hummus, pickles and pickled cabbage with house garlic sauce.", ["Vegetarian"]),
  tray("tray-grilled-chicken", "proteins", "Grilled Chicken", "Marinated grilled chicken. House garlic sauce included.", ["Halal"], trayChickenImg.url, [110, "Serves 10"], [60, "Serves 5"]),
  tray("tray-lamb-gyro", "proteins", "Lamb Gyro", "Thinly sliced lamb and beef gyro. Tzatziki included.", ["Halal", "Contains dairy"], trayGyroImg.url, [110, "Serves 10"], [60, "Serves 5"]),
  tray("tray-falafel", "proteins", "Falafel", "House-made falafel. House garlic sauce included.", ["Vegetarian"], trayFalafelImg.url, [80, "40 pieces"], [45, "20 pieces"]),
  tray("tray-zaki-salad", "salads-sides", "Zaki Salad", "Fresh diced tomatoes, cucumber and onion tossed in our house dressing.", ["Vegetarian"], traySaladImg.url, [48, serves[0]], [27, serves[1]]),
  tray("tray-basmati-rice", "salads-sides", "Buttered Basmati Rice", "Fluffy buttered basmati rice.", ["Vegetarian", "Contains dairy"], trayRiceImg.url, [48, serves[0]], [27, serves[1]]),
  pitaBread,
  tray("tray-hummus", "dips", "Hummus", "Creamy house-made hummus. Served with warm pita bread.", ["Vegetarian", "Vegan"], trayHummusImg.url, [80, serves[0]], [42, serves[1]]),
  tray("tray-baba-ganoush", "dips", "Baba Ganoush", "House-made baba ganoush. Served with warm pita bread.", ["Vegetarian"], trayBabaGanoushImg.url, [80, serves[0]], [42, serves[1]]),
  tray("tray-tzatziki", "dips", "Tzatziki", "Creamy yogurt and cucumber dip with herbs. Served with warm pita bread.", ["Vegetarian", "Contains dairy"], trayTzatzikiImg.url, [80, serves[0]], [42, serves[1]]),
  tray("tray-spicy-feta", "dips", "Spicy Feta", "Creamy roasted pepper and feta cheese dip. Served with warm pita bread.", ["Contains dairy"], trayFetaImg.url, [95, serves[0]], [50, serves[1]]),
  tray("tray-grape-leaves", "dips", "Stuffed Grape Leaves", "Traditional Mediterranean stuffed grape leaves.", ["Vegetarian", "Vegan"], trayGrapeLeavesImg.url, [50, "40 pieces"], [28, "20 pieces"]),
  tray("tray-walnut-baklava", "desserts", "Walnut Baklava", "Traditional layered phyllo pastry with walnuts.", ["Vegetarian", "Contains walnuts"], trayBaklavaImg.url, [70, "20 pieces"], [38, "10 pieces"]),
];

export const cateringAllergenNotice = "Our menu includes wheat, milk, eggs, sesame and tree nuts. Dietary and allergy requirements must be confirmed by the catering team.";

/** Optional equipment; never counts toward the food minimum. */
export const warmingKit = { name: "Disposable Warming Kit", description: "Each kit includes a rack, water pan and fuel.", unitPrice: 15 };

/** Pickup addresses as printed on quotations; Worthington carries its current unit number. */
export const quotationPickupUnits: Record<string, string> = { worthington: "Unit 108" };

/** Catering team phone link; the number itself is not shown as visible text on the Catering page. */
export const cateringTeamPhoneHref = "tel:+16142706291";
