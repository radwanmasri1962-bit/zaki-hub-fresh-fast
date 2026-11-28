import boxedMealsImage from "@/assets/catering-boxed-meals.png.asset.json";
import buffetImage from "@/assets/catering-buffet-packages.png.asset.json";
import traysImage from "@/assets/catering-gyro-trays.png.asset.json";

export const cateringMenuPdf = "/catering/zaki-catering-menu.pdf";
export const cateringMenuPdfAvailable = false;
export const cateringMinimumGuests = 5;

export const cateringStyles = [
  {
    id: "boxed-meals", title: "Individual Boxed Meals", price: 15, startingAt: false, unit: "person",
    description: "Individually packed and labeled. Mix and match your favorite bowls and wraps.",
    button: "Choose Your Meals", image: boxedMealsImage.url,
    alt: "Individually boxed grilled chicken, rice and salad with herb sauce.",
  },
  {
    id: "buffet-packages", title: "Buffet Packages", price: 15.5, startingAt: true, unit: "person",
    description: "Complete Mediterranean spreads with your choice of proteins and accompaniments.",
    button: "Explore Packages", image: buffetImage.url,
    alt: "Mediterranean buffet with rice, chicken, gyro, falafel, hummus, salad, pita and accompaniments.",
  },
  {
    id: "build-your-own-trays", title: "Build Your Own Trays", price: 12, startingAt: true, unit: "tray",
    description: "Create your own Mediterranean spread. Mix and match full and half trays to suit your event.",
    button: "Build Your Menu", image: traysImage.url,
    alt: "Catering tray of gyro meat with individual tzatziki cups.",
  },
] as const;

export const cateringContacts = [
  { name: "Radwan", phone: "614-270-6291", phoneHref: "tel:+16142706291" },
  { name: "Ahmed", phone: "614-377-1274", phoneHref: "tel:+16143771274" },
] as const;
