import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, Cake, GraduationCap, Heart, Mail, Phone } from "lucide-react";
import heroImg from "@/assets/catering-conference-buffet.png.asset.json";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Button } from "@/components/ui/button";
import { contact } from "@/data/locations";
import { cateringContacts, cateringMenuPdf } from "@/data/catering";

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
  { icon: Briefcase, title: "Office Lunches & Corporate Events", copy: "Give team lunches, meetings, training days and client gatherings a fresh change of pace." },
  { icon: Cake, title: "Birthdays & Family Celebrations", copy: "Bring everyone together over Mediterranean favorites made for sharing." },
  { icon: GraduationCap, title: "Graduations & Milestones", copy: "Celebrate the big moments with a spread that makes food part of the occasion." },
  { icon: Heart, title: "Weddings & Community Gatherings", copy: "Share Zaki’s flavors at receptions, neighborhood celebrations and special events." },
];

function HeroText() {
  return (
    <>
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Catering &amp; Events</span>
      <h2 className="mt-3 text-4xl font-bold leading-[1.05] text-cream md:text-4xl lg:text-5xl">
        Good Food.<br />Great Company.<br />Always Zaki.
      </h2>
      <p className="mt-4 text-cream/85 md:text-lg">
        Bring fresh Mediterranean flavors to your next gathering—from office lunches and corporate events to birthdays, graduations and family celebrations.
      </p>
    </>
  );
}

function CateringPage() {
  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-14 md:px-6 md:py-20">
        <h1 className="text-4xl font-bold md:text-6xl">Catering</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">
          Fresh, halal Mediterranean for offices, meetings and events. Boxed meals, buffet packages and trays, made fresh and delivered across Columbus.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button asChild className="h-auto rounded-xl px-6 py-3.5 font-semibold">
            <a href={cateringMenuPdf} target="_blank" rel="noopener noreferrer">View Catering Menu</a>
          </Button>
          <Button asChild variant="outline" className="h-auto rounded-xl px-6 py-3.5 font-semibold">
            <a href={cateringMenuPdf} download="zaki-catering-menu.pdf">Download PDF</a>
          </Button>
        </div>
      </section>

      <section className="mx-auto hidden max-w-6xl px-4 pb-14 md:block md:px-6">
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <object
            type="application/pdf"
            data={cateringMenuPdf}
            aria-label="Zaki catering menu PDF"
            className="h-[900px] w-full"
          >
            <p className="p-6 text-sm text-muted-foreground">
              The menu isn’t displaying here.{" "}
              <a
                className="font-semibold text-primary underline underline-offset-4"
                href={cateringMenuPdf}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open the catering menu PDF
              </a>
              .
            </p>
          </object>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-14 md:px-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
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

      {/* Mobile: text in dark band above full image */}
      <section className="bg-deep md:hidden">
        <div className="px-5 py-10"><HeroText /></div>
        <img src={heroImg.url} alt="Zaki Catering buffet with grilled chicken, gyro meat, falafel, dips, salads, pita and desserts in a conference room." width={1920} height={640} className="block h-auto w-full" />
      </section>
      {/* Desktop: cinematic overlay */}
      <section className="relative hidden overflow-hidden bg-deep md:block">
        <img src={heroImg.url} alt="Zaki Catering buffet with grilled chicken, gyro meat, falafel, dips, salads, pita and desserts in a conference room." width={1920} height={640} className="block aspect-[3/1] min-h-[400px] w-full object-cover object-right" />
        <div className="absolute inset-0 bg-gradient-to-r from-deep from-10% via-deep/70 via-35% to-transparent to-60%" />
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="max-w-sm lg:max-w-md"><HeroText /></div>
          </div>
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
            <ul className="mt-6 divide-y divide-border border-y border-border">
              {occasions.map((o) => (
                <li key={o.title} className="flex gap-3 py-4">
                  <o.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <h3 className="font-semibold">{o.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{o.copy}</p>
                  </div>
                </li>
              ))}
            </ul>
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
