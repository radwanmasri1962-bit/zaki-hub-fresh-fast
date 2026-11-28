import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { boxedMealPrice, boxedMeals } from "@/data/catering";
import { BOXED_MEALS_MINIMUM, lineSubtotal } from "@/lib/catering-order";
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
  const { cart, setQuantity, activeSection } = useCateringOrder();
  if (activeSection !== "boxed-meals") return null;

  return (
    <section id="boxed-meals-order" aria-labelledby="boxed-meals-heading" className="catering-planner-reveal">
      <div>
        <h3 id="boxed-meals-heading" className="text-xl font-bold text-primary md:text-2xl">Choose Your Boxed Meals</h3>
        <p className="mt-1 text-sm text-muted-foreground">Mix and match bowls and wraps, individually packed and labeled. <span className="font-semibold text-primary">${boxedMealPrice} per meal · Minimum {BOXED_MEALS_MINIMUM} meals</span></p>
      </div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
    </section>
  );
}
