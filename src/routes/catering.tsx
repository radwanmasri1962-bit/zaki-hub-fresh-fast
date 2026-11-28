import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, Cake, GraduationCap, Heart, Mail, Phone } from "lucide-react";
import { CateringHero } from "@/components/site/CateringHero";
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

function CateringPage() {
  return (
    <>
      <CateringHero />

      <section aria-labelledby="catering-menu-heading" className="bg-background px-4 py-10 md:px-6 md:py-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="text-center">
            <h2 id="catering-menu-heading" className="text-3xl font-bold md:text-4xl">Explore Our Catering Menu</h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground md:text-lg">
              Discover our boxed meals, buffet packages and catering trays. Freshly prepared for gatherings of 10 or more.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button asChild className="h-auto rounded-xl px-6 py-3.5 font-semibold">
                <a href={cateringMenuPdf} target="_blank" rel="noopener noreferrer">View Catering Menu</a>
              </Button>
              <Button asChild variant="outline" className="h-auto rounded-xl px-6 py-3.5 font-semibold">
                <a href={cateringMenuPdf} download="zaki-catering-menu.pdf">Download PDF</a>
              </Button>
            </div>
          </div>
          <div className="mt-6 overflow-hidden border border-border bg-background">
            <object
              type="application/pdf"
              data={`${cateringMenuPdf}#view=FitH&navpanes=0&toolbar=1`}
              aria-label="Zaki catering menu PDF"
              className="block h-[70svh] min-h-[480px] w-full md:h-[900px]"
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
