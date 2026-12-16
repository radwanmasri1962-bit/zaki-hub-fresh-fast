import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { CATERING_PUBLIC, cateringVisible } from "@/lib/launch-flags";
import { Phone } from "lucide-react";
import { CateringHero } from "@/components/site/CateringHero";
import { CateringOccasions } from "@/components/site/CateringOccasions";
import { CateringStyles } from "@/components/site/CateringStyles";
import { CateringBuilder } from "@/components/site/CateringBuilder";
import { CateringQuoteProvider, useCateringQuote } from "@/components/site/CateringQuoteContext";
import { QuotationView } from "@/components/site/QuotationView";
import { Button } from "@/components/ui/button";
import { CATERING_OCCASIONS_VISIBLE, cateringTeamPhoneHref } from "@/data/catering";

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
          "Halal Mediterranean catering in Columbus: individual meals and build-your-own trays for any gathering. Order from Zaki Mediterranean Grill.",
      },
      {
        property: "og:title",
        content: "Catering | Zaki Mediterranean Grill, Columbus OH",
      },
      {
        property: "og:description",
        content:
          "Halal Mediterranean catering in Columbus: individual meals and build-your-own trays for any gathering. Order from Zaki Mediterranean Grill.",
      },
      { property: "og:url", content: "https://eatzakigrill.com/catering" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://eatzakigrill.com/catering" }],
  }),
  component: CateringPage,
});

function CateringPage() {
  return (
    <CateringQuoteProvider>
      <CateringContent />
    </CateringQuoteProvider>
  );
}

/** Builder, quotation and confirmation share one page and one state, so Edit My Order never loses anything. */
function CateringContent() {
  const { view } = useCateringQuote();
  if (view !== "build") return <QuotationView />;
  return (
    <>
      <CateringHero />

      <CateringStyles />

      <CateringBuilder />

      {CATERING_OCCASIONS_VISIBLE && <CateringOccasions />}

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
