import { Link } from "@tanstack/react-router";
import foodTruckImage from "@/assets/zaki-food-truck-event.png.asset.json";
import { Button } from "@/components/ui/button";
import { CateringOccasionArt } from "./CateringOccasionArt";

const occasions = [
  { art: "office", title: "Corporate Events & Office Lunches" },
  { art: "celebration", title: "Birthdays & Private Celebrations" },
  { art: "graduation", title: "Graduations & Milestones" },
  { art: "wedding", title: "Weddings & Community Gatherings" },
] as const;

/** Occasions + food-truck booking; shown on /catering only while CATERING_OCCASIONS_VISIBLE is on. */
export function CateringOccasions() {
  return (
    <section aria-label="Catering occasions and food truck booking" className="bg-background px-4 pb-10 md:px-6 md:pb-12">
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-food-surface p-6 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Bring Everyone to the Table</p>
          <h2 id="catering-occasions-heading" className="mt-2 text-2xl font-bold md:text-3xl">Catering for Every Occasion</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {occasions.map((occasion) => (
              <li key={occasion.title} className="flex min-w-0 items-center gap-3">
                <CateringOccasionArt occasion={occasion.art} size="sm" />
                <h3 className="min-w-0 text-sm font-semibold leading-snug">{occasion.title}</h3>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid overflow-hidden rounded-2xl bg-primary text-primary-foreground shadow-card sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col justify-center p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Zaki on Wheels</p>
            <h2 id="food-truck-catering-heading" className="mt-2 text-2xl font-bold">Bring Zaki to Your Event.</h2>
            <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">Book our food truck for parties, corporate events, weddings and festivals.</p>
            <Button asChild className="mt-4 h-auto min-h-11 w-fit whitespace-normal border-transparent bg-food-surface px-5 py-3 text-primary hover:bg-cream">
              <Link to="/catering/inquiry" search={{ type: "food-truck" }}>Book the Food Truck</Link>
            </Button>
          </div>
          <img
            src={foodTruckImage.url}
            alt="Zaki food truck serving guests at an indoor event."
            width={1536}
            height={1024}
            loading="lazy"
            className="h-full min-h-48 w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
