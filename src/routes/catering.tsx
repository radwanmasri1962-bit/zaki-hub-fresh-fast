import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, Cake, GraduationCap, Heart, Mail, Phone } from "lucide-react";
import foodTruckImage from "@/assets/zaki-food-truck-event.png.asset.json";
import { CateringHero } from "@/components/site/CateringHero";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Button } from "@/components/ui/button";
import { contact } from "@/data/locations";
import { cateringContacts } from "@/data/catering";

export const Route = createFileRoute("/catering")({
  head: () => ({
    meta: [
      { title: "Catering | Zaki Mediterranean Grill, Columbus OH" },
      {
        name: "description",
        content:
          "Halal Mediterranean catering in Columbus: boxed meals, buffet packages and trays for 10. Order from Zaki Mediterranean Grill.",
      },
      {
        property: "og:title",
        content: "Catering | Zaki Mediterranean Grill, Columbus OH",
      },
      {
        property: "og:description",
        content:
          "Halal Mediterranean catering in Columbus: boxed meals, buffet packages and trays for 10. Order from Zaki Mediterranean Grill.",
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
  { icon: Briefcase, title: "Office Lunches & Corporate Events" },
  { icon: Cake, title: "Birthdays & Family Celebrations" },
  { icon: GraduationCap, title: "Graduations & Milestones" },
  { icon: Heart, title: "Weddings & Community Gatherings" },
];

function CateringPage() {
  return (
    <>
      <CateringHero />

      <section aria-labelledby="catering-occasions-heading" className="bg-background px-4 py-8 md:px-6 md:py-10">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Bring Everyone to the Table</p>
          <h2 id="catering-occasions-heading" className="mt-2 text-3xl font-bold md:text-4xl">Catering for Every Occasion</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-6">
            {occasions.map((occasion) => (
              <li key={occasion.title} className="flex min-w-0 flex-col items-center gap-3 text-center">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-primary/10 bg-primary/5">
                  <occasion.icon className="h-6 w-6 text-primary" strokeWidth={1.7} aria-hidden />
                </span>
                <h3 className="text-sm font-semibold leading-snug">{occasion.title}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="food-truck-catering-heading" className="bg-background px-4 pb-8 md:px-6 md:pb-10">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl bg-primary text-primary-foreground shadow-card">
          <div className="grid md:grid-cols-2">
            <div className="flex flex-col justify-center p-6 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Zaki on Wheels</p>
              <h2 id="food-truck-catering-heading" className="mt-3 text-3xl font-bold md:text-4xl">Bring Zaki to Your Event.</h2>
              <p className="mt-4 text-sm leading-relaxed text-primary-foreground/85 md:text-base">
                Book our food truck for private parties, corporate events, weddings, festivals and celebrations.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild className="h-auto min-h-11 whitespace-normal border-transparent bg-food-surface px-5 py-3 text-primary hover:bg-cream">
                  <a href="#inquiry">Inquire About Our Food Truck</a>
                </Button>
                <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal border-gold bg-transparent px-5 py-3 text-primary-foreground hover:bg-gold hover:text-gold-foreground">
                  <a href="tel:+16142706291">Call for More Information</a>
                </Button>
              </div>
            </div>
            <img
              src={foodTruckImage.url}
              alt="Zaki food truck serving guests at an indoor event."
              width={1536}
              height={1024}
              loading="lazy"
              className="h-full min-h-60 w-full object-cover md:min-h-80"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="catering-menu-heading" className="bg-background px-4 py-10 md:px-6 md:py-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="text-center">
            <h2 id="catering-menu-heading" className="text-3xl font-bold md:text-4xl">Explore Our Catering Menu</h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground md:text-lg">
              Freshly prepared Mediterranean favorites for gatherings of 5 or more.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Catering contact information" className="mx-auto max-w-6xl px-4 pb-2 md:px-6">
        <div className="border-y border-border py-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Catering contact</h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            {cateringContacts.map((person) => (
              <li key={person.name} className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                <a className="font-semibold text-foreground transition-colors hover:text-primary" href={person.phoneHref}>
                  {person.name}: {person.phone}
                </a>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <a className="font-semibold text-foreground transition-colors hover:text-primary" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section id="inquiry" className="scroll-mt-24 bg-background section-pad">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[2fr_3fr] md:px-6 lg:gap-14">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Bring Everyone to the Table</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">A Gathering Worth Sharing.</h2>
            <p className="mt-4 text-muted-foreground">
              Every gathering deserves food people look forward to. Zaki brings Mediterranean flavor to the table with grilled favorites, colorful salads, creamy dips, warm pita and sweet treats.
            </p>
            <p className="mt-3 text-muted-foreground">
              From a working lunch to a milestone celebration, tell us what you’re planning and we’ll help you explore a catering menu for your guests.
            </p>
            <p className="mt-5 text-sm italic text-muted-foreground">
              Have something else in mind? Tell us about your occasion, guest count and food preferences in the form.
            </p>
          </div>
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Request a Quote</h2>
            <p className="mt-2 mb-6 text-muted-foreground">
              Tell us your date, location and estimated guest count, along with any food preferences or dietary requirements you’d like us to consider.
            </p>
            <InquiryForm
              serviceType="catering"
              submitLabel="Request a Quote"
              notesPlaceholder="Tell us about your event, preferred dishes, dietary requirements and anything else you’d like us to know."
            />
          </div>
        </div>
      </section>
    </>
  );
}
