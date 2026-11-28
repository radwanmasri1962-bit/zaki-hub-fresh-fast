import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { boxedMealPrice, boxedMeals } from "@/data/catering";
import { BOXED_MEALS_MINIMUM, boxedMealsSummary, lineSubtotal } from "@/lib/catering-order";
import { useCateringOrder } from "./CateringOrderContext";

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function QuantityControl({ name, value, onChange }: { name: string; value: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => { const n = Number(draft) || 0; setDraft(String(n)); onChange(n); };
  const btn = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-primary/30 bg-white text-primary transition-colors hover:bg-primary/5 disabled:opacity-40";
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
      <button type="button" aria-label={`Decrease ${name}`} disabled={value <= 0} onClick={() => onChange(value - 1)} className={btn}><Minus className="h-4 w-4" aria-hidden /></button>
      <input aria-label={`${name} quantity`} inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()}
        className="w-full min-w-0 rounded-lg border border-input bg-white px-2 py-2 text-center text-base font-semibold outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30" />
      <button type="button" aria-label={`Increase ${name}`} onClick={() => onChange(value + 1)} className={btn}><Plus className="h-4 w-4" aria-hidden /></button>
    </div>
  );
}

export function BoxedMealsOrder() {
  const { order, cart, setQuantity, activeSection, backToCategories } = useCateringOrder();
  const ref = useRef<HTMLElement>(null);
  const open = activeSection === "boxed-meals";
  useEffect(() => {
    if (!open) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [open]);
  if (!open) return null;

  const s = boxedMealsSummary(order, cart);
  const outstanding: string[] = [];
  if (s.vegetarianShort > 0) outstanding.push(`${s.vegetarianShort} more vegetarian ${s.vegetarianShort === 1 ? "meal" : "meals"} needed`);
  if (s.veganNeedsConfirmation) outstanding.push(`${order.vegan} vegan ${order.vegan === 1 ? "guest" : "guests"}: Zaki will confirm options`);
  if (s.notesNeedConfirmation) outstanding.push("Other dietary requests: Zaki will confirm");

  return (
    <section ref={ref} id="boxed-meals-order" aria-labelledby="boxed-meals-heading" className="catering-planner-reveal mt-10 scroll-mt-24">
      <div className="text-center">
        <h3 id="boxed-meals-heading" className="text-2xl font-bold text-primary md:text-3xl">Choose Your Boxed Meals</h3>
        <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">Mix and match your favorite Mediterranean bowls and wraps. Individually packed and labeled for your event.</p>
        <p className="mt-2 font-semibold text-primary">${boxedMealPrice} per meal · Minimum {BOXED_MEALS_MINIMUM} meals</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {boxedMeals.map((meal) => {
            const qty = cart[meal.id]?.quantity ?? 0;
            return (
              <li key={meal.id} data-boxed-meal={meal.id} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-white">
                <img src={meal.image} alt={meal.name} width={1536} height={1024} loading="lazy" className="aspect-[3/2] w-full bg-white object-contain" />
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="min-w-0 text-lg leading-6 text-primary">{meal.name}</h4>
                    <span className="shrink-0 font-semibold text-primary">${meal.unitPrice}</span>
                  </div>
                  <span className={`mt-2 w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${meal.vegetarian ? "bg-accent/10 text-accent" : "bg-gold/15 text-foreground"}`}>{meal.label}</span>
                  <p className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">{meal.description}</p>
                  <div className="mt-auto">
                    <QuantityControl name={meal.name} value={qty} onChange={(n) => setQuantity(meal, n)} />
                    <p className="mt-2 text-right text-sm text-muted-foreground">Subtotal <span data-testid={`subtotal-${meal.id}`} className="font-semibold text-primary">{money(lineSubtotal({ unitPrice: meal.unitPrice, quantity: qty }))}</span></p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside aria-labelledby="boxed-summary-heading" className="h-fit rounded-xl border border-border bg-cream p-5 lg:sticky lg:top-24">
          <h4 id="boxed-summary-heading" className="text-lg text-primary">Your Order</h4>
          <dl className="mt-3 space-y-2 text-sm" aria-live="polite">
            <div className="flex justify-between"><dt>Total guests</dt><dd data-testid="summary-guests" className="font-semibold">{s.guests}</dd></div>
            <div className="flex justify-between"><dt>Boxed meals</dt><dd data-testid="summary-meals" className="font-semibold">{s.meals}</dd></div>
            <div className="flex justify-between"><dt>Vegetarian meals</dt><dd data-testid="summary-veg" className="font-semibold">{s.vegetarianMeals}</dd></div>
            <div>
              <dt>Outstanding dietary requirements</dt>
              <dd data-testid="summary-outstanding" className="mt-1 text-muted-foreground">
                {outstanding.length ? <ul className="list-disc space-y-1 pl-4">{outstanding.map((o) => <li key={o}>{o}</li>)}</ul> : "None"}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base"><dt className="font-semibold">Food subtotal</dt><dd data-testid="summary-subtotal" className="font-bold text-primary">{money(s.subtotal)}</dd></div>
          </dl>
          {s.belowMinimum && s.meals > 0 && (
            <p role="status" className="mt-3 flex gap-2 text-sm text-destructive"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Minimum order is {BOXED_MEALS_MINIMUM} boxed meals.</p>
          )}
          {s.meals > 0 && s.mealsShortOfGuests > 0 && (
            <p role="status" className="mt-3 flex gap-2 text-sm text-foreground"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />You've selected {s.meals} meals for {s.guests} guests — add {s.mealsShortOfGuests} more so everyone has a meal.</p>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Delivery, service and tax are not included.</p>
          <Button type="button" variant="outline" onClick={backToCategories} className="mt-4 h-auto min-h-11 w-full whitespace-normal py-3">
            <ArrowLeft className="h-4 w-4" aria-hidden />Continue Building Your Order
          </Button>
        </aside>
      </div>
    </section>
  );
}
