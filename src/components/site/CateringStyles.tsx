import { Leaf, Users, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cateringMinimumGuests, cateringStyles } from "@/data/catering";
import { CateringOrderProvider, useCateringOrder } from "./CateringOrderContext";
import { CateringPlanner } from "./CateringPlanner";
import { BoxedMealsOrder } from "./BoxedMealsOrder";
import { BuffetOrder } from "./BuffetOrder";
import { TraysOrder } from "./TraysOrder";
import { CateringExtras } from "./CateringExtras";

export function CateringStyles() {
  return (
    <CateringOrderProvider>
      <CateringStylesInner />
    </CateringOrderProvider>
  );
}

function CateringStylesInner() {
  const { openPlanner, order, plannerOpen } = useCateringOrder();
  return (
    <section aria-labelledby="catering-menu-heading" className="bg-background px-4 py-10 md:px-6 md:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase text-gold">Your Event. Your Menu.</p>
          <h2 id="catering-menu-heading" className="scroll-mt-24 mt-3 text-3xl font-bold text-primary md:text-4xl">Choose Your Catering Style</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground md:text-lg">
            Three ways to enjoy Zaki. Catering for gatherings of {cateringMinimumGuests} or more.
          </p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {cateringStyles.map((category) => (
            <article key={category.id} data-catering-style={category.id} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-food-surface">
              <img src={category.image} alt={category.alt} width={1448} height={1086} loading="lazy" className="aspect-[4/3] w-full object-contain" />
              <div className="flex flex-1 flex-col p-5 lg:p-6">
                <h3 className="min-h-14 text-xl leading-7 text-primary">{category.title}</h3>
                <p className="mt-2 font-semibold text-primary">
                  {category.startingAt ? "From " : ""}${Number.isInteger(category.price) ? category.price : category.price.toFixed(2)} <span className="text-sm font-normal">per {category.unit}</span>
                </p>
                <p className="mt-3 mb-6 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
                <Button type="button" data-catering-category={category.id} aria-controls="catering-planner" aria-pressed={plannerOpen && order.style === category.id} onClick={() => openPlanner(category.id)} className="mt-auto h-auto min-h-11 w-full whitespace-normal py-3">
                  {category.button}
                </Button>
              </div>
            </article>
          ))}
        </div>
        <ul className="mt-7 flex flex-wrap justify-center gap-x-8 gap-y-4 border-y border-border py-5 text-sm font-medium text-primary">
          <li className="flex items-center gap-2"><Users className="h-4 w-4" aria-hidden />Minimum {cateringMinimumGuests} Guests</li>
          <li className="flex items-center gap-2"><Leaf className="h-4 w-4" aria-hidden />Dietary Options</li>
          <li className="flex items-center gap-2"><Utensils className="h-4 w-4" aria-hidden />Disposables Included</li>
        </ul>
        <CateringPlanner />
        <BoxedMealsOrder />
        <BuffetOrder />
        <TraysOrder />
        <CateringExtras />
      </div>
    </section>
  );
}