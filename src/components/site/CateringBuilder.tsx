import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, CheckCircle2, ChevronUp, FileText, Loader2, MapPin, ShieldCheck, Trash2, UtensilsCrossed, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cateringAllergenNotice, cateringGroups, cateringProducts, cateringStyles, warmingKit, type CateringProduct } from "@/data/catering";
import { locations } from "@/data/locations";
import { verifyDeliveryAddress } from "@/lib/catering-address.functions";
import {
  cateringQuoteConfig as config, computeQuote, deliveryText, formatEventDate, isHolidayDate, lineId, localDate, minimumShortfall, money, noticeHoursFor,
  quoteBlockers, serviceLabels, shortfallMessage, type QuoteRequest, type ServiceId,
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

function Menu() {
  const { tab, openTab } = useCateringQuote();
  const pita = cateringProducts.find((p) => p.id === "pita-bread");
  return (
    <div>
      <div role="tablist" aria-label="Catering menu" className="grid grid-cols-2 gap-1 rounded-xl bg-primary/5 p-1">
        {cateringStyles.map((s) => (
          <button key={s.id} type="button" role="tab" id={`tab-${s.id}`} aria-selected={tab === s.id} aria-controls="catering-menu-panel" onClick={() => openTab(s.id)}
            className="min-h-11 rounded-lg px-2 py-2 text-sm font-semibold leading-tight text-primary transition-colors aria-selected:bg-primary aria-selected:text-primary-foreground">
            {s.title}
          </button>
        ))}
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
  const { request, distance, setQuantity, update } = useCateringQuote();
  const [open, setOpen] = useState(false);
  const q = computeQuote(request, distance?.miles ?? null);
  const shortBy = minimumShortfall(request.cart);
  const Row = ({ k, v, id, strong }: { k: string; v: string; id?: string; strong?: boolean }) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
      <dt className={strong ? "font-semibold" : ""}>{k}</dt>
      <dd data-testid={id} className={`text-right tabular-nums ${strong ? "text-base font-bold text-primary" : "font-semibold"}`}>{v}</dd>
    </div>
  );
  return (
    <aside aria-labelledby="order-summary-heading" className="z-20 h-fit rounded-xl border border-border bg-cream p-4 shadow-card max-lg:sticky max-lg:bottom-3 max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:sticky lg:top-24 lg:p-5 lg:shadow-none">
      <button type="button" aria-expanded={open} aria-controls="order-summary-body" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 text-left lg:pointer-events-none">
        <h3 id="order-summary-heading" className="text-lg text-primary">Your Order</h3>
        <span className="flex items-center gap-2 text-sm font-bold text-primary lg:hidden">Food {money(q.food)}<ChevronUp className={`h-4 w-4 transition-transform ${open ? "" : "rotate-180"}`} aria-hidden /></span>
      </button>
      {shortBy > 0 && q.lines.length > 0 && !open && <p className="mt-1 text-xs text-destructive lg:hidden">{shortfallMessage(shortBy)}</p>}
      <div id="order-summary-body" className={`${open ? "block" : "hidden"} max-h-[60vh] overflow-y-auto lg:block lg:max-h-[calc(100vh-8rem)]`}>
        {q.lines.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nothing added yet. Choose your food to see your subtotal.</p> : (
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
        <dl className="mt-3 space-y-1.5 text-sm" aria-live="polite">
          <Row k="Food subtotal" v={money(q.food)} id="summary-food" />
          {q.equipment > 0 && (
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-2">
              <dt>Warming kits × {request.warmingKits}</dt>
              <dd data-testid="summary-equipment" className="text-right font-semibold tabular-nums">{money(q.equipment)}</dd>
              <button type="button" aria-label="Remove warming kits" onClick={() => update({ warmingKits: 0 })} className="text-destructive"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
            </div>
          )}
          {q.delivery && <Row k={q.delivery.kind === "staffed" ? "Staffed service" : "Delivery"} v={deliveryText(q.delivery)} id="summary-delivery" />}
          {q.gratuity > 0 && <Row k="Gratuity (18%)" v={money(q.gratuity)} id="summary-gratuity" />}
          {q.lines.length > 0 && <div className="border-t border-border pt-2"><Row k="Estimated total" v={money(q.estimatedTotal)} id="summary-total" strong /></div>}
          {q.deposit != null && <Row k="Deposit to confirm (50%)" v={money(q.deposit)} id="summary-deposit" />}
        </dl>
        {q.lines.length > 0 && shortBy > 0 && <p role="status" data-testid="minimum-message" className="mt-3 flex gap-2 rounded-lg bg-white p-2.5 text-xs font-medium text-destructive"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />{shortfallMessage(shortBy)}</p>}
        {q.lines.length > 0 && shortBy === 0 && <p role="status" data-testid="minimum-message" className="mt-3 flex gap-2 rounded-lg bg-white p-2.5 text-xs font-medium text-primary"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />{money(config.minFoodSubtotal).replace(".00", "")} food minimum met.</p>}
        {q.lines.length > 0 && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Prices exclude applicable taxes. Final pricing is confirmed by our catering team.</p>}
      </div>
    </aside>
  );
}

function EventDetails() {
  const { request: r, update, distance, setDistance } = useCateringQuote();
  const verifyFn = useServerFn(verifyDeliveryAddress);
  const [verifyError, setVerifyError] = useState("");
  const verify = useMutation({
    mutationFn: (a: QuoteRequest["address"]) => verifyFn({ data: a }),
    onSuccess: (res) => {
      if (res.ok) { setVerifyError(""); setDistance({ miles: res.miles, verifiedAddress: res.formattedAddress }); }
      else setVerifyError(`${res.message} Delivery fee pending confirmation.`);
    },
    onError: () => setVerifyError("We couldn't calculate the distance right now. Delivery fee pending confirmation."),
  });
  const a = r.address;
  const setAddress = (patch: Partial<QuoteRequest["address"]>) => { setVerifyError(""); setDistance(null); update({ address: { ...a, ...patch } }); };
  const canVerify = a.street.trim().length >= 3 && a.city.trim().length >= 2 && /^[A-Za-z]{2}$/.test(a.state) && /^\d{5}(-\d{4})?$/.test(a.zip.trim());
  const fee = computeQuote(r, distance?.miles ?? null).delivery;
  const service = (id: ServiceId, hint: string) => (
    <label key={id} className={choice}><input type="radio" name="service" checked={r.service === id} onChange={() => update({ service: id })} className={radio} /><span><span className="font-semibold">{serviceLabels[id]}</span><span className="block text-muted-foreground">{hint}</span></span></label>
  );
  const yesNo = (name: string, value: boolean | null, set: (v: boolean) => void, yes: string, no: string, yesFirst: boolean) => {
    const opt = (v: boolean) => <label key={String(v)} className={choice}><input type="radio" name={name} checked={value === v} onChange={() => set(v)} className={radio} /><span className="font-semibold">{v ? yes : no}</span></label>;
    return <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-md">{yesFirst ? [opt(true), opt(false)] : [opt(false), opt(true)]}</div>;
  };
  return (
    <section aria-labelledby="event-details-heading" className="rounded-xl bg-background p-4 md:p-6">
      <h3 id="event-details-heading" className="text-xl font-bold text-primary md:text-2xl">Complete Your Event Details</h3>
      <div className="mt-4 space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="min-w-0">
            <p id="guests-label" className={`${legend} flex items-center gap-2`}><Users className="h-4 w-4" aria-hidden />Number of guests</p>
            <div className="mt-1.5 max-w-44"><QuantityControl name="Number of guests" min={1} value={r.guests} onChange={(guests) => update({ guests: Math.min(config.maxGuests, guests) })} /></div>
            <p className={`mt-1 text-xs ${r.guests < config.minGuests ? "font-medium text-destructive" : "text-muted-foreground"}`}>Minimum {config.minGuests} guests.</p>
          </div>
          <Field id="event-date" text="Event date">
            <input id="event-date" type="date" min={localDate(new Date())} value={r.eventDate} onChange={(e) => update({ eventDate: e.target.value })} className={input} suppressHydrationWarning />
            <p data-testid="event-weekday" className="mt-1 min-h-4 text-xs font-medium text-primary">{formatEventDate(r.eventDate)}</p>
          </Field>
          <Field id="event-time" text="Event time">
            <input id="event-time" type="time" value={r.eventTime} onChange={(e) => update({ eventTime: e.target.value })} className={input} />
            <p className="mt-1 text-xs text-muted-foreground">Please order at least {noticeHoursFor(r.eventDate, r.guests)} hours ahead{isHolidayDate(r.eventDate) ? " for holiday dates" : ""}.</p>
          </Field>
        </div>

        <fieldset>
          <legend className={legend}>How would you like your catering?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {service("delivery", "Delivered ready to serve.")}
            {service("pickup", "Collect from a Zaki location.")}
            {service("staffed", "Service and cleanup. Quoted separately.")}
          </div>
        </fieldset>

        {(r.service === "delivery" || r.service === "staffed") && (
          <div className="grid gap-3 sm:grid-cols-6">
            <div className="sm:col-span-4"><Field id="addr-street" text={r.service === "delivery" ? "Delivery address" : "Event address"}><input id="addr-street" autoComplete="address-line1" maxLength={120} value={a.street} onChange={(e) => setAddress({ street: e.target.value })} className={input} /></Field></div>
            <div className="sm:col-span-2"><Field id="addr-unit" text="Suite or floor" optional><input id="addr-unit" autoComplete="address-line2" maxLength={60} value={a.unit} onChange={(e) => setAddress({ unit: e.target.value })} className={input} /></Field></div>
            <div className="sm:col-span-3"><Field id="addr-city" text="City"><input id="addr-city" autoComplete="address-level2" maxLength={60} value={a.city} onChange={(e) => setAddress({ city: e.target.value })} className={input} /></Field></div>
            <div className="sm:col-span-1"><Field id="addr-state" text="State"><input id="addr-state" autoComplete="address-level1" maxLength={2} value={a.state} onChange={(e) => setAddress({ state: e.target.value.toUpperCase() })} className={input} /></Field></div>
            <div className="sm:col-span-2"><Field id="addr-zip" text="ZIP code"><input id="addr-zip" autoComplete="postal-code" inputMode="numeric" maxLength={10} value={a.zip} onChange={(e) => setAddress({ zip: e.target.value })} className={input} /></Field></div>
            {r.service === "delivery" ? (
              <>
                <div className="flex flex-col gap-2 sm:col-span-6 sm:flex-row sm:items-center">
                  <Button type="button" variant="outline" disabled={!canVerify || verify.isPending || !!distance} onClick={() => verify.mutate(a)} className="h-auto min-h-11 shrink-0 px-5 py-2.5">
                    {verify.isPending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Calculating…</> : distance ? "Address Verified" : "Calculate Delivery Fee"}
                  </Button>
                  <p data-testid="address-status" role="status" className="min-w-0 text-sm">
                    {distance ? <span className="flex items-start gap-1.5 text-primary"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{distance.verifiedAddress} · {distance.miles} mi · {fee ? deliveryText(fee) : ""}</span>
                      : verifyError ? <span className="text-destructive">{verifyError}</span>
                      : <span className="text-muted-foreground">Delivery fees: $35 up to 5 miles, $45 to 10, $55 to 15, $65 to 20. Beyond 20 miles is quoted separately.</span>}
                  </p>
                </div>
                <div className="sm:col-span-6"><Field id="addr-notes" text="Delivery instructions" optional><textarea id="addr-notes" rows={2} maxLength={500} value={r.instructions} onChange={(e) => update({ instructions: e.target.value })} placeholder="Loading dock, parking, building access" className={input} /></Field></div>
              </>
            ) : (
              <div className="sm:col-span-6"><Field id="service-requirements" text="Service requirements" optional><textarea id="service-requirements" rows={2} maxLength={1000} value={r.serviceRequirements} onChange={(e) => update({ serviceRequirements: e.target.value })} placeholder="Setup, serving staff, cleanup, timing" className={input} /><p className="mt-1 text-xs text-muted-foreground">Staffed catering is quoted separately by our catering team.</p></Field></div>
            )}
          </div>
        )}
        {r.service === "pickup" && (
          <div>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Pickup location">
              {locations.map((l) => (
                <label key={l.id} className={choice}><input type="radio" name="pickup-location" checked={r.pickupLocation === l.id} onChange={() => update({ pickupLocation: l.id })} className={radio} /><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /><span><span className="font-semibold">{l.name}</span><span className="block text-muted-foreground">{l.address} {l.cityStateZip}</span></span></label>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Pickup has no delivery charge.</p>
          </div>
        )}

        <fieldset>
          <legend className={legend}>Would you like disposable food warming kits?</legend>
          <p className="mt-0.5 text-xs text-muted-foreground">{money(warmingKit.unitPrice)} per kit. {warmingKit.description}</p>
          {yesNo("warming-kits", r.warmingKits > 0, (v) => update({ warmingKits: v ? Math.max(1, r.warmingKits) : 0 }), "Yes", "No", false)}
          {r.warmingKits > 0 && (
            <div className="mt-3 flex items-center gap-3">
              <div className="w-36"><QuantityControl name="Warming kits" min={1} value={r.warmingKits} onChange={(n) => update({ warmingKits: Math.min(100, n) })} /></div>
              <p data-testid="kits-total" className="text-sm font-semibold text-primary">{money(r.warmingKits * warmingKit.unitPrice)}</p>
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend className={legend}>Would you like complimentary plates, cutlery, napkins and serving utensils?</legend>
          <p className="mt-0.5 text-xs text-muted-foreground">No additional charge.</p>
          {yesNo("disposables", r.disposables == null ? null : r.disposables === "yes", (v) => update({ disposables: v ? "yes" : "no" }), "Yes, please", "No, thank you", true)}
        </fieldset>

        <Field id="order-notes" text="Allergies and special requests" optional>
          <textarea id="order-notes" rows={3} maxLength={1000} value={r.notes} onChange={(e) => update({ notes: e.target.value })} placeholder="Please let us know about any food allergies, dietary requirements or special instructions." className={input} />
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
        <Field id="cust-company" text="Company or organization" optional><input id="cust-company" autoComplete="organization" maxLength={120} value={c.company} onChange={(e) => set({ company: e.target.value })} className={input} /></Field>
        <Field id="cust-email" text="Email address"><input id="cust-email" type="email" autoComplete="email" required maxLength={255} value={c.email} onChange={(e) => set({ email: e.target.value })} className={input} /></Field>
        <Field id="cust-phone" text="Telephone number"><input id="cust-phone" type="tel" autoComplete="tel" required maxLength={30} value={c.phone} onChange={(e) => set({ phone: e.target.value })} className={input} /></Field>
      </div>
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
      {errors.length > 0 && (
        <div data-testid="quote-blockers" role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-white p-4 text-sm">
          <p className="font-semibold text-destructive">Before we can prepare your quotation:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      )}
      <div className="mt-6 border-t border-border pt-5">
        <Button type="button" onClick={onView} className="h-auto min-h-12 w-full px-8 py-3 text-base sm:w-auto"><FileText className="h-5 w-5" aria-hidden />View My Quotation</Button>
        <p className="mt-2 text-xs text-muted-foreground">No payment is taken and nothing is sent until you choose to send your quotation request.</p>
      </div>
    </section>
  );
}

const conditions = [
  { icon: Users, text: `Minimum ${config.minGuests} guests` },
  { icon: Wallet, text: `Minimum food order ${money(config.minFoodSubtotal).replace(".00", "")}` },
  { icon: ShieldCheck, text: "All meats are halal" },
  { icon: UtensilsCrossed, text: "Complimentary disposables available" },
];

/** Choose Food → Complete Event Details → View Quotation, on one page with one live order summary. */
export function CateringBuilder() {
  const { request, viewQuotation } = useCateringQuote();
  const [attempted, setAttempted] = useState(false);
  const errors = attempted ? quoteBlockers(request, new Date()) : [];
  const onView = () => {
    const blockers = quoteBlockers(request, new Date());
    if (blockers.length) { setAttempted(true); toast.error("Please complete the items listed above the button."); return; }
    viewQuotation();
  };
  return (
    <section id="catering-order" aria-labelledby="catering-order-heading" className="scroll-mt-20 bg-background px-4 pb-12 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 id="catering-order-heading" className="text-3xl font-bold text-primary md:text-4xl">Build Your Menu. Get an Instant Quote.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground md:text-lg">Choose your favorites, customize your event and receive your personalized catering quotation instantly.</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-7 gap-y-3 border-y border-border py-4 text-sm font-medium text-primary">
            {conditions.map(({ icon: Icon, text }) => <li key={text} className="flex items-center gap-2"><Icon className="h-4 w-4" aria-hidden />{text}</li>)}
          </ul>
        </div>
        <div className="mt-6 grid gap-6 rounded-2xl border border-border bg-cream/60 p-3 md:p-5 lg:grid-cols-[minmax(0,1fr)_320px]">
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
