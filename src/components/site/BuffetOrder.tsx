import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, Check, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buffetPackages } from "@/data/catering";
import {
  CATERING_MIN_GUESTS, buffetDietaryNotes, buffetProteinsValid, cartLines, cartSubtotal, foodSubtotal, clampGuests,
  lineSubtotal, proteinLabels, toggleProtein, type Protein,
} from "@/lib/catering-order";
import { useCateringOrder } from "./CateringOrderContext";

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const allProteins: Protein[] = ["chicken", "gyro", "falafel"];
type Pkg = (typeof buffetPackages)[number];

function GuestControl({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => { const n = clampGuests(Number(draft)); setDraft(String(n)); onChange(n); };
  const btn = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-primary/30 bg-white text-primary hover:bg-primary/5 disabled:opacity-40";
  return (
    <div className="grid max-w-xs grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
      <button type="button" aria-label="Decrease package guests" disabled={value <= CATERING_MIN_GUESTS} onClick={() => onChange(clampGuests(value - 1))} className={btn}><Minus className="h-4 w-4" aria-hidden /></button>
      <input id="buffet-guests" inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()}
        className="w-full min-w-0 rounded-lg border border-input bg-white px-2 py-2.5 text-center text-base font-semibold outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30" />
      <button type="button" aria-label="Increase package guests" onClick={() => onChange(clampGuests(value + 1))} className={btn}><Plus className="h-4 w-4" aria-hidden /></button>
    </div>
  );
}

function Customizer({ pkg, onDone }: { pkg: Pkg; onDone: () => void }) {
  const { order, cart, setQuantity } = useCateringOrder();
  const existing = cart[pkg.id];
  const [guests, setGuests] = useState(existing?.quantity ?? order.guests);
  const [proteins, setProteins] = useState<Protein[]>(
    (existing?.proteins as Protein[] | undefined) ?? (pkg.proteinCount === 3 ? [...allProteins] : []),
  );
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }), [pkg.id]);
  const valid = buffetProteinsValid(pkg, proteins);
  const notes = buffetDietaryNotes(order, proteins);
  const remaining = pkg.proteinCount - proteins.length;

  return (
    <div ref={ref} id="buffet-customize" className="catering-planner-reveal mt-6 scroll-mt-24 rounded-2xl border border-border bg-cream p-5 md:p-7">
      <h4 className="text-xl text-primary">Customize: {pkg.name}</h4>
      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="buffet-guests" className="text-sm font-semibold text-primary">Number of guests</label>
          <div className="mt-2"><GuestControl value={guests} onChange={setGuests} /></div>
          <p className="mt-2 text-xs text-muted-foreground">Minimum {CATERING_MIN_GUESTS} guests · from your event planner: {order.guests} guests ({order.vegetarian} vegetarian, {order.vegan} vegan)</p>
        </div>
        <fieldset>
          <legend className="text-sm font-semibold text-primary">
            {pkg.proteinNote}{pkg.proteinCount < 3 && remaining > 0 ? ` · ${remaining} more to choose` : ""}
          </legend>
          <div className="mt-2 grid gap-2">
            {allProteins.map((p) => {
              const checked = proteins.includes(p);
              const locked = pkg.proteinCount === 3 || (!checked && pkg.proteinCount === 2 && proteins.length >= 2);
              return (
                <label key={p} className={`flex items-center gap-2 rounded-lg border bg-white px-3 py-2.5 text-sm ${checked ? "border-primary ring-2 ring-primary/15" : "border-input"} ${locked && !checked ? "opacity-50" : ""} ${pkg.proteinCount === 3 ? "" : "cursor-pointer"}`}>
                  <input type={pkg.proteinCount === 1 ? "radio" : "checkbox"} name="buffet-protein" checked={checked} disabled={locked}
                    onChange={() => setProteins((cur) => toggleProtein(pkg, cur, p))} className="accent-[var(--primary)]" />
                  {proteinLabels[p]}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      {notes.length > 0 && (
        <ul className="mt-5 space-y-2 rounded-lg border border-gold/40 bg-white p-3 text-sm" data-testid="buffet-dietary-notes">
          {notes.map((n) => <li key={n} className="flex gap-2"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />{n}</li>)}
        </ul>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">{money(pkg.unitPrice)} × {guests} guests = <span data-testid="buffet-package-subtotal" className="text-lg font-bold text-primary">{money(lineSubtotal({ unitPrice: pkg.unitPrice, quantity: guests }))}</span></p>
        <Button type="button" disabled={!valid} onClick={() => { setQuantity(pkg, guests, { proteins, dietaryNotes: notes }); onDone(); }} className="h-auto min-h-11 px-6 py-3">
          {existing ? "Update Package" : "Add Package to Catering Order"}
        </Button>
      </div>
    </div>
  );
}

export function BuffetOrder() {
  const { order, cart, removeLine, activeSection, backToCategories } = useCateringOrder();
  const [selected, setSelected] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  const open = activeSection === "buffet-packages";
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, [open]);
  if (!open) return null;

  const pkg = buffetPackages.find((p) => p.id === selected);
  const lines = cartLines(cart);

  return (
    <section ref={ref} id="buffet-order" aria-labelledby="buffet-heading" className="catering-planner-reveal mt-10 scroll-mt-24">
      <div className="text-center">
        <h3 id="buffet-heading" className="text-2xl font-bold text-primary md:text-3xl">Choose Your Buffet Package</h3>
        <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">Complete Mediterranean catering spreads, freshly prepared for gatherings of {CATERING_MIN_GUESTS} or more.</p>
      </div>

      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {buffetPackages.map((p) => {
          const inCart = !!cart[p.id];
          return (
            <li key={p.id} data-buffet-package={p.id} className={`flex min-w-0 flex-col overflow-hidden rounded-lg border bg-white ${selected === p.id ? "border-primary ring-2 ring-primary/20" : "border-border"}`}>
              <img src={p.image} alt={p.name} width={1536} height={1024} loading="lazy" className="aspect-[3/2] w-full bg-white object-contain" />
              <div className="flex flex-1 flex-col p-5">
                <h4 className="text-lg uppercase tracking-wide text-primary">{p.name}</h4>
                <p className="mt-1 text-xl font-bold text-primary">{money(p.unitPrice)} <span className="text-sm font-normal text-muted-foreground">per person</span></p>
                <p className="text-xs text-muted-foreground">Minimum {CATERING_MIN_GUESTS} guests</p>
                <p className="mt-4 text-sm font-semibold text-foreground">{p.proteinNote}:</p>
                <p className="text-sm text-muted-foreground">{allProteins.map((x) => proteinLabels[x]).join(" · ")}</p>
                <p className="mt-4 text-sm font-semibold text-foreground">Includes:</p>
                <ul className="mt-1 mb-5 space-y-1 text-sm text-muted-foreground">
                  {p.includes.map((i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />{i}</li>)}
                </ul>
                <Button type="button" variant={selected === p.id ? "default" : "outline"} onClick={() => setSelected(p.id)} className="mt-auto h-auto min-h-11 w-full whitespace-normal py-3">
                  {inCart ? "Edit This Package" : "Select This Package"}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {pkg && <Customizer key={pkg.id} pkg={pkg} onDone={() => setSelected(null)} />}

      <aside aria-labelledby="catering-cart-heading" className="mt-8 rounded-xl border border-border bg-cream p-5 md:p-6">
        <h4 id="catering-cart-heading" className="text-lg text-primary">Your Catering Order</h4>
        <p className="mt-1 text-sm text-muted-foreground">{order.guests} guests · {order.vegetarian} vegetarian · {order.vegan} vegan</p>
        {lines.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nothing added yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border" data-testid="catering-cart">
            {lines.map((l) => (
              <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold">{l.name}</p>
                  <p className="text-muted-foreground">
                    {l.section === "buffet-packages" ? `${l.quantity} guests × ${money(l.unitPrice)}` : `${l.quantity} × ${money(l.unitPrice)}`}
                    {l.proteins?.length ? ` · ${l.proteins.map((x) => proteinLabels[x as Protein]).join(", ")}` : ""}
                  </p>
                  {l.dietaryNotes?.map((n) => <p key={n} className="text-xs text-muted-foreground">{n}</p>)}
                </div>
                <p className="text-right font-semibold text-primary">{money(lineSubtotal(l))}</p>
                {l.section === "buffet-packages" && (
                  <div className="col-span-2 flex gap-4">
                    <button type="button" onClick={() => setSelected(l.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"><Pencil className="h-3.5 w-3.5" aria-hidden />Edit {l.name}</button>
                    <button type="button" onClick={() => { removeLine(l.id); if (selected === l.id) setSelected(null); }} className="inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline"><Trash2 className="h-3.5 w-3.5" aria-hidden />Remove {l.name}</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex justify-between border-t border-border pt-3"><span className="font-semibold">Food subtotal</span><span data-testid="catering-cart-total" className="font-bold text-primary">{money(foodSubtotal(cart))}</span></div>
        <p className="mt-2 text-xs text-muted-foreground">Delivery, staffed service and tax are not included. Chafing equipment and staffed service are not part of the package price.</p>
        <Button type="button" variant="outline" onClick={backToCategories} className="mt-4 h-auto min-h-11 w-full whitespace-normal py-3 sm:w-auto sm:px-6">
          <ArrowLeft className="h-4 w-4" aria-hidden />Continue Building Your Order
        </Button>
      </aside>
    </section>
  );
}
