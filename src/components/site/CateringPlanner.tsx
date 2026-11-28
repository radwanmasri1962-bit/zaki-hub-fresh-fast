import { useEffect, useRef, useState } from "react";
import { Leaf, Minus, Plus, Sprout, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cateringStyles } from "@/data/catering";
import { CATERING_MIN_GUESTS, continueLabels, standardGuests } from "@/lib/catering-order";
import { useCateringOrder } from "./CateringOrderContext";

const input = "w-full rounded-lg border border-input bg-white px-3 py-2.5 text-base outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30";

export function NumberField({ id, label, value, onChange, min, icon }: { id: string; label: string; value: number; onChange: (n: number) => void; min: number; icon: React.ReactNode }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => { const n = Math.max(min, Number(draft) || 0); setDraft(String(n)); onChange(n); };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold text-primary">{icon}{label}</label>
      <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
        <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid h-11 w-11 place-items-center rounded-full border border-primary/30 bg-white text-primary transition-colors hover:bg-primary/5 disabled:opacity-40">
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <input id={id} inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={`${input} text-center font-semibold`} />
        <button type="button" aria-label={`Increase ${label.toLowerCase()}`} onClick={() => onChange(value + 1)} className="grid h-11 w-11 place-items-center rounded-full border border-primary/30 bg-white text-primary transition-colors hover:bg-primary/5">
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function CateringPlanner() {
  const { order, plannerOpen, update, openSection } = useCateringOrder();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!plannerOpen) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [plannerOpen, order.style]);

  if (!plannerOpen) return null;
  return (
    <section ref={ref} id="catering-planner" aria-labelledby="catering-planner-heading" className="catering-planner-reveal mt-8 scroll-mt-24 rounded-2xl border border-border bg-cream p-5 md:p-8">
      <h3 id="catering-planner-heading" className="text-2xl font-bold text-primary md:text-3xl">Let's Plan Your Catering</h3>
      <p className="mt-2 max-w-2xl text-muted-foreground">Tell us a little about your gathering so we can help you build the perfect catering menu.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <NumberField id="planner-guests" label="Number of guests" value={order.guests} min={CATERING_MIN_GUESTS} onChange={(guests) => update({ guests })} icon={<Users className="h-4 w-4" aria-hidden />} />
        <NumberField id="planner-vegetarian" label="Vegetarian guests" value={order.vegetarian} min={0} onChange={(vegetarian) => update({ vegetarian })} icon={<Leaf className="h-4 w-4" aria-hidden />} />
        <NumberField id="planner-vegan" label="Vegan guests" value={order.vegan} min={0} onChange={(vegan) => update({ vegan })} icon={<Sprout className="h-4 w-4" aria-hidden />} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        Minimum {CATERING_MIN_GUESTS} guests · <span data-testid="standard-guests" className="font-semibold text-primary">{standardGuests(order)} standard</span>, {order.vegetarian} vegetarian, {order.vegan} vegan
      </p>

      <div className="mt-6">
        <label htmlFor="planner-notes" className="text-sm font-semibold text-primary">Other dietary requirements <span className="font-normal text-muted-foreground">(optional)</span></label>
        <textarea id="planner-notes" rows={2} maxLength={500} value={order.dietaryNotes} onChange={(e) => update({ dietaryNotes: e.target.value })} placeholder="Gluten-free requests, food allergies or other needs" className={`${input} mt-2`} />
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-primary">Catering style</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {cateringStyles.map((s) => (
            <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-white px-3 py-3 text-sm font-medium has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/20">
              <input type="radio" name="planner-style" value={s.id} checked={order.style === s.id} onChange={() => update({ style: s.id })} className="accent-[var(--primary)]" />
              {s.title}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <Button type="button" disabled={order.style === "build-your-own-trays"} onClick={() => openSection(order.style)} data-catering-continue={order.style} className="h-auto min-h-11 px-6 py-3 disabled:opacity-100">{continueLabels[order.style]}</Button>
        {order.style === "build-your-own-trays" && <p className="text-sm text-muted-foreground">Ordering for this style opens soon.</p>}
      </div>
    </section>
  );
}
