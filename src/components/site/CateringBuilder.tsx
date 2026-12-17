import { useState } from "react";
import { ChevronUp, FileText, Trash2, UtensilsCrossed, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cateringAllergenNotice, cateringGroups, cateringProducts, cateringStyles, type CateringProduct, type CateringStyleId } from "@/data/catering";
import {
  availabilityNotice, cateringQuoteConfig as config, computeQuote, formatEventDate, lineId, localDate, money,
  quoteBlockers, serviceLabels, subtotalLabel, type ServiceId,
} from "@/lib/catering-quote";
import { useCateringQuote } from "./CateringQuoteContext";
import { QuantityControl } from "./QuantityControl";

const input = "w-full rounded-lg border border-input bg-white px-3 py-2.5 text-base outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30";
const choice = "flex cursor-pointer items-start gap-3 rounded-lg border border-input bg-white p-3 text-sm has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/20";
const legend = "text-sm font-semibold text-primary";
const radio = "mt-0.5 accent-[var(--primary)]";

function Field({ id, text, optional, children }: { id: string; text: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={legend}>{text}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

const labelTone = (l: string) => (l === "Vegetarian" || l === "Vegan" ? "bg-accent/10 text-accent" : l === "Halal" ? "bg-gold/20 text-foreground" : "bg-muted text-muted-foreground");

function ProductRow({ p }: { p: CateringProduct }) {
  const { request, setQuantity } = useCateringQuote();
  const [picks, setPicks] = useState<string[]>(() => Array.from({ length: p.choose?.count ?? 0 }, () => ""));
  const chosen = picks.every((x) => x !== "") ? picks.map(Number) : null;
  return (
    <li data-product={p.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-3 rounded-lg border border-border bg-white p-3 sm:grid-cols-[6rem_minmax(0,1fr)] xl:grid-cols-[6rem_minmax(0,1fr)_17.5rem] xl:items-center">
      {p.image
        ? <img src={p.image} alt={p.name} width={192} height={192} loading="lazy" className="aspect-square w-full rounded-md bg-white object-contain" />
        : <div role="img" aria-label={`${p.name} photo coming soon`} className="grid aspect-square w-full place-items-center rounded-md bg-muted text-muted-foreground"><UtensilsCrossed className="h-6 w-6" aria-hidden /></div>}
      <div className="min-w-0">
        <h5 className="text-base font-semibold leading-6 text-primary">{p.name}</h5>
        <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{p.description}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {p.labels.map((l) => <span key={l} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${labelTone(l)}`}>{l}</span>)}
        </div>
      </div>
      <div className="col-span-2 space-y-2 sm:col-span-1 sm:col-start-2 xl:col-start-3">
        {p.choose && (
          <div className="grid grid-cols-2 gap-2">
            {picks.map((v, i) => (
              <select key={i} aria-label={`${p.name} ${p.choose!.label.toLowerCase()} ${i + 1}`} value={v} onChange={(e) => setPicks((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))} className={`${input} px-2 py-2 text-sm`}>
                <option value="">{p.choose!.label} {i + 1}…</option>
                {p.choose!.from.map((name, n) => <option key={name} value={n}>{name}</option>)}
              </select>
            ))}
          </div>
        )}
        {p.options.map((o) => {
          const id = p.choose ? (chosen ? lineId(p.id, o.id, chosen) : null) : lineId(p.id, o.id);
          return (
            <div key={o.id} className="grid grid-cols-[minmax(0,1fr)_8.25rem] items-center gap-3">
              <div className="min-w-0 text-sm leading-5">
                <p className="font-semibold leading-5 text-primary">{o.label}</p>
                <p className="text-xs text-muted-foreground"><span className="text-sm font-semibold text-foreground">{money(o.price)}</span> · {o.portion}</p>
              </div>
              <QuantityControl name={`${p.name}, ${o.label}`} disabled={!id} value={id ? request.cart[id] ?? 0 : 0} onChange={(n) => id && setQuantity(id, n)} />
            </div>
          );
        })}
        {p.choose && !chosen && <p className="text-xs text-muted-foreground">Choose {p.choose.count} appetizers to add this platter. No extra charge.</p>}
      </div>
    </li>
  );
}

const switchLabels: Record<CateringStyleId, string> = { "boxed-meals": "Individual Meals", "build-your-own-trays": "Catering Trays" };

function Menu() {
  const { tab, openTab } = useCateringQuote();
  const pita = cateringProducts.find((p) => p.id === "pita-bread");
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div role="tablist" aria-label="Catering menu" className="inline-flex gap-1 rounded-full border border-border bg-white p-1">
          {cateringStyles.map((s) => (
            <button key={s.id} type="button" role="tab" id={`tab-${s.id}`} aria-selected={tab === s.id} aria-controls="catering-menu-panel" onClick={() => openTab(s.id)}
              className="min-h-9 rounded-full px-3.5 py-1.5 text-sm font-semibold leading-tight text-primary transition-colors aria-selected:bg-primary aria-selected:text-primary-foreground">
              {switchLabels[s.id]}
            </button>
          ))}
        </div>
      </div>
      <div id="catering-menu-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-5 space-y-7">
        {cateringGroups[tab].map((g) => (
          <section key={g.id} aria-labelledby={`group-${g.id}`}>
            <h4 id={`group-${g.id}`} className="text-lg font-bold text-primary">{g.label}</h4>
            {g.note && <p className="mt-1 text-sm text-muted-foreground">{g.note}</p>}
            <ul className="mt-3 space-y-2.5">
              {cateringProducts.filter((p) => p.group === g.id).map((p) => <ProductRow key={p.id} p={p} />)}
              {g.id === "bowls" && pita && <ExtraPita />}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/** Additional pita by the piece, offered beside the individual meals; it is the same line as on the Pita Bread tray row. */
function ExtraPita() {
  const { request, setQuantity } = useCateringQuote();
  const id = lineId("pita-bread", "piece");
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_8.25rem] items-center gap-3 rounded-lg border border-dashed border-border bg-white p-3">
      <div className="min-w-0 text-sm"><p className="font-semibold text-primary">Additional Pita Bread — $1.00 per piece</p><p className="text-xs text-muted-foreground">Warm pita bread. Order as many as you need.</p></div>
      <QuantityControl name="Additional pita bread, piece" value={request.cart[id] ?? 0} onChange={(n) => setQuantity(id, n)} />
    </li>
  );
}

function OrderSummary() {
  const { request, setQuantity } = useCateringQuote();
  const [open, setOpen] = useState(false);
  const q = computeQuote(request);
  return (
    <aside aria-labelledby="order-summary-heading" className="z-20 h-fit rounded-xl border border-border bg-cream p-4 shadow-card max-lg:sticky max-lg:bottom-3 max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:sticky lg:top-24 lg:p-5 lg:shadow-none">
      <button type="button" aria-expanded={open} aria-controls="order-summary-body" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 text-left lg:pointer-events-none">
        <h3 id="order-summary-heading" className="text-lg text-primary">Your Selection</h3>
        <span className="flex items-center gap-2 text-sm font-bold text-primary lg:hidden">{money(q.food)}<ChevronUp className={`h-4 w-4 transition-transform ${open ? "" : "rotate-180"}`} aria-hidden /></span>
      </button>
      <div id="order-summary-body" className={`${open ? "block" : "hidden"} max-h-[60vh] overflow-y-auto lg:block lg:max-h-[calc(100vh-8rem)]`}>
        {q.lines.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nothing added yet. Choose your food to see your estimated subtotal.</p> : (
          <ul data-testid="summary-lines" className="mt-2 divide-y divide-border border-y border-border text-sm">
            {q.lines.map((l) => (
              <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1 py-2.5">
                <span className="min-w-0 font-medium leading-5">{l.name}</span>
                <span className="text-right font-semibold tabular-nums">{money(l.total)}</span>
                <span className="col-span-2 min-w-0 text-xs text-muted-foreground">{l.variation} · {l.portion} · {money(l.unitPrice)} each</span>
                <div className="w-28"><QuantityControl compact name={`${l.name}, ${l.variation}`} value={l.quantity} onChange={(n) => setQuantity(l.id, n)} /></div>
                <button type="button" aria-label={`Remove ${l.name}, ${l.variation}`} onClick={() => setQuantity(l.id, 0)} className="grid h-8 w-8 place-items-center justify-self-end rounded-full text-destructive hover:bg-destructive/5"><Trash2 className="h-4 w-4" aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
        <dl className="mt-3 text-sm" aria-live="polite">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
            <dt className="font-semibold">{subtotalLabel}</dt>
            <dd data-testid="summary-food" className="text-right text-base font-bold tabular-nums text-primary">{money(q.food)}</dd>
          </div>
        </dl>
        {q.lines.length > 0 && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Food only. Our catering team will confirm final pricing and arrangements with you personally.</p>}
      </div>
    </aside>
  );
}

function EventDetails() {
  const { request: r, update } = useCateringQuote();
  const preference = (id: ServiceId | null, label: string) => (
    <label key={label} className={choice}><input type="radio" name="service" checked={r.service === id} onChange={() => update({ service: id })} className={radio} /><span className="font-semibold">{label}</span></label>
  );
  return (
    <section aria-labelledby="event-details-heading" className="rounded-xl bg-background p-4 md:p-6">
      <h3 id="event-details-heading" className="text-xl font-bold text-primary md:text-2xl">Your Event</h3>
      <div className="mt-4 space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="event-date" text="Event date">
            <input id="event-date" type="date" min={localDate(new Date())} value={r.eventDate} onChange={(e) => update({ eventDate: e.target.value })} className={input} suppressHydrationWarning />
            <p data-testid="event-weekday" className="mt-1 min-h-4 text-xs font-medium text-primary">{formatEventDate(r.eventDate)}</p>
          </Field>
          <Field id="event-time" text="Event time">
            <input id="event-time" type="time" value={r.eventTime} onChange={(e) => update({ eventTime: e.target.value })} className={input} />
          </Field>
          <div className="min-w-0">
            <label htmlFor="event-guests" className={`${legend} flex items-center gap-2`}><Users className="h-4 w-4" aria-hidden /><span>Estimated guests<span className="font-normal text-muted-foreground"> (optional)</span></span></label>
            <input id="event-guests" inputMode="numeric" placeholder="e.g. 8" value={r.guests > 0 ? String(r.guests) : ""}
              onChange={(e) => update({ guests: Math.min(config.maxGuests, Number(e.target.value.replace(/\D/g, "").slice(0, 4)) || 0) })} className={`${input} mt-1.5`} />
          </div>
        </div>

        <p data-testid="availability-notice" className="-mt-3 text-xs text-muted-foreground">{availabilityNotice}</p>

        <fieldset>
          <legend className={legend}>Pickup or delivery?<span className="font-normal text-muted-foreground"> (optional)</span></legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {preference("pickup", serviceLabels.pickup)}
            {preference("delivery", serviceLabels.delivery)}
            {preference(null, "Not sure yet")}
          </div>
        </fieldset>

        <Field id="event-address" text="Event address" optional>
          <input id="event-address" autoComplete="street-address" maxLength={300} value={r.address} onChange={(e) => update({ address: e.target.value })} placeholder="Street, city and ZIP code" className={input} />
        </Field>

        <Field id="order-notes" text="Special requests or additional information" optional>
          <textarea id="order-notes" rows={3} maxLength={1000} value={r.notes} onChange={(e) => update({ notes: e.target.value })} placeholder="Allergies, dietary requirements, setup or anything else we should know." className={input} />
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{cateringAllergenNotice}</p>
        </Field>
      </div>
    </section>
  );
}

function CustomerDetails({ onView, errors }: { onView: () => void; errors: string[] }) {
  const { request: r, update, trap, setTrap } = useCateringQuote();
  const c = r.customer;
  const set = (patch: Partial<typeof c>) => update({ customer: { ...c, ...patch } });
  return (
    <section aria-labelledby="customer-heading" className="rounded-xl bg-background p-4 md:p-6">
      <h3 id="customer-heading" className="text-xl font-bold text-primary md:text-2xl">Your Information</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field id="cust-name" text="Full name"><input id="cust-name" autoComplete="name" required maxLength={100} value={c.name} onChange={(e) => set({ name: e.target.value })} className={input} /></Field>
        <Field id="cust-company" text="Company name" optional><input id="cust-company" autoComplete="organization" maxLength={120} value={c.company} onChange={(e) => set({ company: e.target.value })} className={input} /></Field>
        <Field id="cust-email" text="Email address"><input id="cust-email" type="email" autoComplete="email" required maxLength={255} value={c.email} onChange={(e) => set({ email: e.target.value })} className={input} /></Field>
        <Field id="cust-phone" text="Telephone number"><input id="cust-phone" type="tel" autoComplete="tel" required maxLength={30} value={c.phone} onChange={(e) => set({ phone: e.target.value })} className={input} /></Field>
      </div>
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
      {errors.length > 0 && (
        <div data-testid="quote-blockers" role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-white p-4 text-sm">
          <p className="font-semibold text-destructive">Just a few things before you continue:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      )}
      <div className="mt-6 border-t border-border pt-5">
        <Button type="button" onClick={onView} className="h-auto min-h-12 w-full px-8 py-3 text-base sm:w-auto"><FileText className="h-5 w-5" aria-hidden />Review Your Selection</Button>
        <p className="mt-2 text-xs text-muted-foreground">No payment is taken and nothing is sent until you submit your catering inquiry.</p>
      </div>
    </section>
  );
}

/** Select items → review the selection and subtotal → enter details → submit, on one page with one live summary. */
export function CateringBuilder() {
  const { request, opened, viewQuotation } = useCateringQuote();
  const [attempted, setAttempted] = useState(false);
  const errors = attempted ? quoteBlockers(request, new Date()) : [];
  const onView = () => {
    const blockers = quoteBlockers(request, new Date());
    if (blockers.length) { setAttempted(true); toast.error("Please complete the items listed above the button."); return; }
    viewQuotation();
  };
  // The two category cards are the way in; nothing of the ordering interface shows before one is pressed.
  if (!opened) return null;
  return (
    <section id="catering-order" aria-label="Catering order" className="scroll-mt-20 bg-background px-4 pb-12 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 rounded-2xl border border-border bg-cream/60 p-3 md:p-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            <div className="rounded-xl bg-background p-4 md:p-6"><Menu /></div>
            <EventDetails />
            <CustomerDetails onView={onView} errors={errors} />
          </div>
          <OrderSummary />
        </div>
      </div>
    </section>
  );
}
