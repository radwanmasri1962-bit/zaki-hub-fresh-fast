import boxedMealsImage from "@/assets/mediterranean-feast-meal-box-spread.png.asset.json";
import buffetImage from "@/assets/mediterranean-catering-buffet-spread.png.asset.json";
import traysImage from "@/assets/mediterranean-catering-feast-spread.png.asset.json";

export const cateringMenuPdf = "/catering/zaki-catering-menu.pdf";
export const cateringMenuPdfAvailable = false;
export const cateringMinimumGuests = 10;

export const cateringStyles = [
  {
    id: "boxed-meals", title: "Individual Boxed Meals", price: 15, startingAt: false, unit: "person",
    description: "Individually packed and labeled. Mix and match your favorite bowls and wraps.",
    button: "Choose Your Meals", image: boxedMealsImage.url,
    alt: "Individually boxed Mediterranean meals spread.",
  },
  {
    id: "buffet-packages", title: "Buffet Packages", price: 15.5, startingAt: true, unit: "person",
    description: "Complete Mediterranean spreads with your choice of proteins and accompaniments.",
    button: "Explore Packages", image: buffetImage.url,
    alt: "Mediterranean catering buffet spread.",
  },
  {
    id: "build-your-own-trays", title: "Build Your Own Trays", price: 12, startingAt: true, unit: "tray",
    description: "Create your own Mediterranean spread. Mix and match full and half trays to suit your event.",
    button: "Build Your Menu", image: traysImage.url,
    alt: "Mediterranean catering trays feast spread.",
  },
] as const;

export const cateringContacts = [
  { name: "Radwan", phone: "614-270-6291", phoneHref: "tel:+16142706291" },
  { name: "Ahmed", phone: "614-377-1274", phoneHref: "tel:+16143771274" },
] as const;

import chickenBowlImg from "@/assets/boxed-chicken-bowl.png.asset.json";
import gyroBowlImg from "@/assets/boxed-gyro-bowl.png.asset.json";
import vegPlatterImg from "@/assets/boxed-veg-platter.png.asset.json";
import gyroHeroImg from "@/assets/boxed-gyro-hero.png.asset.json";
import chickenWrapImg from "@/assets/boxed-chicken-wrap.png.asset.json";
import falafelWrapImg from "@/assets/boxed-falafel-wrap.png.asset.json";

export const boxedMealPrice = 15;

const boxed = (id: string, name: string, description: string, label: "Halal" | "Vegetarian", image: string) => ({
  id, section: "boxed-meals" as const, name, description, label, image,
  unitPrice: boxedMealPrice, vegetarian: label === "Vegetarian",
});

export const boxedMeals = [
  boxed("boxed-zaki-chicken-bowl", "Zaki Chicken Bowl", "Marinated grilled chicken, buttered basmati rice, fresh Zaki salad and house garlic sauce.", "Halal", chickenBowlImg.url),
  boxed("boxed-lamb-gyro-bowl", "Lamb Gyro Bowl", "Thinly sliced lamb and beef gyro, buttered basmati rice, fresh Zaki salad and tzatziki.", "Halal", gyroBowlImg.url),
  boxed("boxed-zaki-veg-platter", "Zaki Veg Platter", "House-made falafel, creamy hummus, fresh Zaki salad and warm pita triangles.", "Vegetarian", vegPlatterImg.url),
  boxed("boxed-gyro-the-hero", "Gyro the Hero Box", "Lamb and beef gyro wrapped in Greek pita with tzatziki, served with Stacy's pita chips.", "Halal", gyroHeroImg.url),
  boxed("boxed-zaki-chicken-wrap", "Zaki Chicken Wrap Box", "Marinated grilled chicken wrapped in Greek pita with house garlic sauce, served with Stacy's pita chips.", "Halal", chickenWrapImg.url),
  boxed("boxed-revenge-of-the-falafel", "Revenge of the Falafel Box", "House-made falafel wrapped in Greek pita with house garlic sauce, served with Stacy's pita chips.", "Vegetarian", falafelWrapImg.url),
];

const buffetIncludesBase = ["Buttered basmati rice", "Zaki salad", "Warm pita bread", "Garlic sauce", "Tzatziki", "Disposable plates, cutlery, napkins and serving utensils"];
const buffetIncludesPlus = ["Buttered basmati rice", "Zaki salad", "Hummus", "One individual bag of Stacy's pita chips per guest", "Stuffed grape leaves", "Warm pita bread", "Garlic sauce", "Tzatziki", "Disposable plates, cutlery, napkins and serving utensils"];

import buffetClassicImg from "@/assets/buffet-classic.png.asset.json";
import buffetSignatureImg from "@/assets/buffet-signature.png.asset.json";
import buffetFeastImg from "@/assets/buffet-feast.png.asset.json";

export const buffetPackages = [
  { id: "buffet-classic", section: "buffet-packages" as const, name: "Classic Zaki Package", unitPrice: 15.5, vegetarian: false, proteinCount: 1 as const, proteinNote: "Choose one protein", includes: buffetIncludesBase, image: buffetClassicImg.url },
  { id: "buffet-signature", section: "buffet-packages" as const, name: "Signature Zaki Package", unitPrice: 18.5, vegetarian: false, proteinCount: 2 as const, proteinNote: "Choose two proteins", includes: buffetIncludesPlus, image: buffetSignatureImg.url },
  { id: "buffet-feast", section: "buffet-packages" as const, name: "Zaki Feast Package", unitPrice: 19.5, vegetarian: false, proteinCount: 3 as const, proteinNote: "Includes all three proteins", includes: buffetIncludesPlus, image: buffetFeastImg.url },
];

/* ---------- Build Your Own Trays: one pricing source (full price only; half = 60% derived) ---------- */
import trayHummusImg from "@/assets/tray-creamy-hummus-tray-with-pita-chips.webp.asset.json";
import trayFetaImg from "@/assets/tray-creamy-roasted-pepper-feta-dip.png.asset.json";
import trayTzatzikiImg from "@/assets/tray-creamy-tzatziki-in-a-silver-tray.png.asset.json";
import traySaladImg from "@/assets/tray-diced-tomato-cucumber-onion-salad-tray.webp.asset.json";
import trayGrapeLeavesImg from "@/assets/tray-glossy-dolmades-catering-tray.webp.asset.json";
import trayFalafelImg from "@/assets/tray-golden-falafel-tray-with-herb-topped-sauces.webp.asset.json";
import trayRiceImg from "@/assets/tray-golden-rice-in-foil-catering-tray.webp.asset.json";
import trayGyroImg from "@/assets/tray-gyro-meat-tray-with-tzatziki-cups.webp.asset.json";
import trayBaklavaImg from "@/assets/tray-golden-baklava-tray-with-pistachios.png.asset.json";
import trayChickenImg from "@/assets/tray-grilled-chicken-catering-pan-with-ranch-cups.png.asset.json";
import trayPitaImg from "@/assets/tray-pita-tray-with-sauces-and-tongs.webp.asset.json";

export type TrayCategory = "proteins" | "dips" | "salads-sides" | "desserts";
export const trayCategories: { id: TrayCategory; label: string }[] = [
  { id: "proteins", label: "Protein Trays" },
  { id: "dips", label: "Dips & Appetizers" },
  { id: "salads-sides", label: "Salads & Sides" },
  { id: "desserts", label: "Desserts" },
];

export type TrayProduct = {
  id: string; category: TrayCategory; name: string; description: string;
  fullPrice: number; fullYield: number; unit: "servings" | "pieces";
  labels: string[]; vegetarian: boolean;
  /** null = not yet verified; vegan/gluten-free filters stay hidden until verified. */
  vegan: boolean | null; glutenFree: boolean | null;
  pricingPending: boolean; image: string | null;
};

const tray = (p: Omit<TrayProduct, "vegan" | "glutenFree" | "pricingPending"> & Partial<Pick<TrayProduct, "vegan" | "pricingPending">>): TrayProduct =>
  ({ vegan: null, glutenFree: null, pricingPending: false, ...p });

export const trayProducts: TrayProduct[] = [
  tray({ id: "tray-grilled-chicken", category: "proteins", name: "Grilled Chicken Tray", description: "Marinated grilled chicken served with house garlic sauce.", fullPrice: 85, fullYield: 10, unit: "servings", labels: ["Halal"], vegetarian: false, vegan: false, image: trayChickenImg.url }),
  tray({ id: "tray-lamb-gyro", category: "proteins", name: "Lamb Gyro Tray", description: "Thinly sliced lamb and beef gyro served with tzatziki.", fullPrice: 85, fullYield: 10, unit: "servings", labels: ["Halal"], vegetarian: false, vegan: false, image: trayGyroImg.url }),
  tray({ id: "tray-falafel", category: "proteins", name: "Falafel Tray", description: "House-made falafel served with garlic sauce.", fullPrice: 65, fullYield: 40, unit: "pieces", labels: ["Vegetarian"], vegetarian: true, vegan: false, image: trayFalafelImg.url }),
  tray({ id: "tray-hummus-pita-chips", category: "dips", name: "Hummus & Pita Chips", description: "Creamy hummus served with individual bags of Stacy's pita chips.", fullPrice: 35, fullYield: 10, unit: "servings", labels: ["Vegetarian"], vegetarian: true, image: trayHummusImg.url }),
  tray({ id: "tray-tzatziki", category: "dips", name: "Tzatziki Tray", description: "Creamy yogurt and cucumber dip with herbs.", fullPrice: 45, fullYield: 10, unit: "servings", labels: ["Vegetarian", "Contains dairy"], vegetarian: true, vegan: false, image: trayTzatzikiImg.url }),
  tray({ id: "tray-spicy-feta", category: "dips", name: "Spicy Feta Tray", description: "Creamy roasted pepper and feta cheese dip.", fullPrice: 55, fullYield: 10, unit: "servings", labels: ["Vegetarian", "Contains dairy"], vegetarian: true, vegan: false, image: trayFetaImg.url }),
  tray({ id: "tray-grape-leaves", category: "dips", name: "Stuffed Grape Leaves", description: "Mediterranean stuffed grape leaves.", fullPrice: 35, fullYield: 40, unit: "pieces", labels: ["Vegetarian"], vegetarian: true, image: trayGrapeLeavesImg.url }),
  tray({ id: "tray-zaki-salad", category: "salads-sides", name: "Zaki Salad", description: "Fresh diced tomatoes, cucumber and onion tossed in house dressing.", fullPrice: 30, fullYield: 10, unit: "servings", labels: ["Vegetarian"], vegetarian: true, image: traySaladImg.url }),
  tray({ id: "tray-basmati-rice", category: "salads-sides", name: "Buttered Basmati Rice", description: "Buttered basmati rice.", fullPrice: 30, fullYield: 10, unit: "servings", labels: ["Vegetarian", "Contains dairy"], vegetarian: true, vegan: false, image: trayRiceImg.url }),
  tray({ id: "tray-pita-sauces", category: "salads-sides", name: "Pita & Sauces", description: "Warm pita triangles, garlic sauce and tzatziki.", fullPrice: 20, fullYield: 10, unit: "servings", labels: ["Vegetarian"], vegetarian: true, vegan: false, image: trayPitaImg.url }),
  tray({ id: "tray-walnut-baklava", category: "desserts", name: "Walnut Baklava", description: "Traditional layered phyllo pastry with walnuts.", fullPrice: 45, fullYield: 20, unit: "pieces", labels: ["Vegetarian", "Contains walnuts"], vegetarian: true, image: trayBaklavaImg.url }),
];

export const cateringExtras = [
  { id: "extra-canned-soda", section: "beverages" as const, name: "Canned Soda", description: "Assorted canned soft drinks.", unitPrice: 2.5, unit: "each", vegetarian: true, icon: "soda" as const },
  { id: "extra-bottled-water", section: "beverages" as const, name: "Bottled Water", description: "Individual bottles of drinking water.", unitPrice: 2, unit: "each", vegetarian: true, icon: "water" as const },
  { id: "extra-warming-kit", section: "extras" as const, name: "Disposable Warming Kit", description: "Includes warming rack, aluminum water pan and fuel.", unitPrice: 15, unit: "per kit", vegetarian: true, icon: "warming" as const },
];
