import boxedMealsImage from "@/assets/mediterranean-feast-meal-box-spread.png.asset.json";
import buffetImage from "@/assets/mediterranean-catering-buffet-spread.png.asset.json";
import traysImage from "@/assets/mediterranean-catering-feast-spread.png.asset.json";

export const cateringMenuPdf = "/catering/zaki-catering-menu.pdf";
export const cateringMenuPdfAvailable = false;
export const cateringMinimumGuests = 5;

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
