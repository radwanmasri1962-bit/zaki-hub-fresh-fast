import { chickenKebabPromotion } from "@/data/promotions";
import { ScrollReveal } from "./ScrollReveal";

/** Supplied Chicken Kebab Plate artwork with its limited-time pricing line. */
export function ChickenKebabPromo() {
  const promo = chickenKebabPromotion;
  return (
    <section aria-label={`${promo.name} promotion`} className="bg-cream px-4 pb-14 pt-2 md:px-6 md:pb-20">
      <ScrollReveal className="mx-auto max-w-6xl">
        <img src={promo.image} alt={promo.alt} className="kebab-promo-image" loading="lazy" draggable={false} />
        <div className="mt-6 text-center md:mt-8">
          <p className="gold-shimmer text-xs font-semibold uppercase tracking-[0.3em] md:text-sm">{promo.label}</p>
          <p className="mt-2 text-4xl font-bold text-primary md:text-5xl">{promo.price}</p>
          <p className="mt-3 text-sm italic text-foreground/80 md:text-base">{promo.locationNote}</p>
        </div>
      </ScrollReveal>
    </section>
  );
}
