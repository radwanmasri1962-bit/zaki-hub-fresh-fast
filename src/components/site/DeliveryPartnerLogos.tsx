import { deliveryPartners } from "@/data/promotions";
import { ScrollReveal } from "./ScrollReveal";

/** Official delivery partner marks, shown side by side under the homepage hero. */
export function DeliveryPartnerLogos() {
  return (
    <section aria-label="Delivery partners" className="bg-cream px-4 pt-8 pb-4 md:px-6 md:pt-10">
      <ScrollReveal className="mx-auto max-w-6xl">
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5 md:gap-x-16">
          {deliveryPartners.map(partner => {
            const mark = (
              <img src={partner.logo} alt={partner.alt} className="delivery-partner-logo" loading="lazy" draggable={false} />
            );
            return (
              <li key={partner.id}>
                {partner.url ? (
                  <a href={partner.url} target="_blank" rel="noopener noreferrer" className="delivery-partner-link">
                    {mark}
                  </a>
                ) : (
                  mark
                )}
              </li>
            );
          })}
        </ul>
      </ScrollReveal>
    </section>
  );
}
