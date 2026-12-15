import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { CATERING_PUBLIC, cateringVisible } from "@/lib/launch-flags";
import { Phone } from "lucide-react";
import foodTruckImage from "@/assets/zaki-food-truck-event.png.asset.json";
import { CateringHero } from "@/components/site/CateringHero";
import { CateringOccasionArt } from "@/components/site/CateringOccasionArt";
import { CateringStyles } from "@/components/site/CateringStyles";
import { Button } from "@/components/ui/button";
import { cateringTeamPhoneHref } from "@/data/catering";

export const Route = createFileRoute("/catering")({
  // Pre-launch gate: hidden on the published site until CATERING_PUBLIC is true.
  beforeLoad: () => {
    if (!cateringVisible()) throw notFound();
  },
  head: () => ({
    meta: [
      ...(CATERING_PUBLIC ? [] : [{ name: "robots", content: "noindex, nofollow" }]),
      { title: "Catering | Zaki Mediterranean Grill, Columbus OH" },
      {
        name: "description",
        content:
          "Halal Mediterranean catering in Columbus: individual meals and build-your-own trays for 10 or more. Order from Zaki Mediterranean Grill.",
      },
      {
        property: "og:title",
        content: "Catering | Zaki Mediterranean Grill, Columbus OH",
      },
      {
        property: "og:description",
        content:
          "Halal Mediterranean catering in Columbus: individual meals and build-your-own trays for 10 or more. Order from Zaki Mediterranean Grill.",
      },
      { property: "og:url", content: "https://eatzakigrill.com/catering" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://eatzakigrill.com/catering" }],
  }),
  component: CateringPage,
});

const occasions = [
  { art: "office", title: "Corporate Events & Office Lunches" },
  { art: "celebration", title: "Birthdays & Private Celebrations" },
  { art: "graduation", title: "Graduations & Milestones" },
  { art: "wedding", title: "Weddings & Community Gatherings" },
] as const;

function CateringPage() {
  return (
    <>
      <CateringHero />

      <section aria-label="Catering occasions and food truck booking" className="bg-background px-4 pt-8 md:px-6 md:pt-10">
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

      <CateringStyles />

      <section aria-labelledby="catering-team-heading" className="bg-background px-4 pb-12 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="catering-team-heading" className="text-2xl font-bold">Prefer to speak with our catering team?</h2>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button asChild className="h-auto min-h-11 px-5 py-3"><a href={cateringTeamPhoneHref}><Phone className="h-4 w-4" aria-hidden />Call Our Catering Team</a></Button>
            <Button asChild variant="outline" className="h-auto min-h-11 px-5 py-3"><Link to="/catering/inquiry">Request a Custom Quote</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
