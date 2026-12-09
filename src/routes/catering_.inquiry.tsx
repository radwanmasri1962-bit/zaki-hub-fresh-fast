import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { CATERING_PUBLIC, cateringVisible } from "@/lib/launch-flags";
import { ArrowLeft } from "lucide-react";
import { InquiryForm } from "@/components/site/InquiryForm";

const title = "Catering Inquiry | Zaki Mediterranean Grill, Columbus OH";
const description = "Request a custom catering quote or book the Zaki food truck for your Columbus event.";

export const Route = createFileRoute("/catering_/inquiry")({
  validateSearch: (search: Record<string, unknown>): { type?: "food-truck" } =>
    search["type"] === "food-truck" ? { type: "food-truck" } : {},
  // Pre-launch gate: hidden on the published site until CATERING_PUBLIC is true.
  beforeLoad: () => {
    if (!cateringVisible()) throw notFound();
  },
  head: () => ({
    meta: [
      ...(CATERING_PUBLIC ? [] : [{ name: "robots", content: "noindex, nofollow" }]),
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://eatzakigrill.com/catering/inquiry" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://eatzakigrill.com/catering/inquiry" }],
  }),
  component: CateringInquiryPage,
});

function CateringInquiryPage() {
  const { type } = Route.useSearch();
  const navigate = Route.useNavigate();
  const serviceType = type === "food-truck" ? "food-truck" : "catering";
  return (
    <section className="bg-background section-pad">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[2fr_3fr] md:px-6 lg:gap-14">
        <div>
          <Link to="/catering" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden />Back to Catering</Link>
          <span className="mt-6 block text-xs font-semibold uppercase tracking-[0.2em] text-gold">Bring Everyone to the Table</span>
          <h1 className="mt-3 text-3xl font-bold md:text-4xl">Request a Custom Quote</h1>
          <p className="mt-4 text-muted-foreground">
            Prefer some help instead of building your own order? Tell us your date, location and estimated guest count, along with any food preferences or dietary requirements, and our catering team will get back to you.
          </p>
        </div>
        <div>
          <fieldset className="mb-5">
            <legend className="text-sm font-semibold">Inquiry type</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {([["catering", "Catering"], ["food-truck", "Food Truck Booking"]] as const).map(([id, label]) => (
                <label key={id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-input bg-card px-4 py-3 text-sm font-semibold has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/20">
                  <input type="radio" name="inquiry-type" checked={serviceType === id} onChange={() => navigate({ search: id === "food-truck" ? { type: "food-truck" } : {}, replace: true })} className="accent-[var(--primary)]" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <InquiryForm
            key={serviceType}
            serviceType={serviceType}
            submitLabel={serviceType === "food-truck" ? "Request Food Truck Booking" : "Request a Quote"}
            notesPlaceholder="Tell us about your event, preferred dishes, dietary requirements and anything else you’d like us to know."
          />
        </div>
      </div>
    </section>
  );
}
