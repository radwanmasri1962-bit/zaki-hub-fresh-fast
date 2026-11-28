import { useEffect, useRef, useState } from "react";
import { Leaf, MapPin, Minus, Plus, Sprout, Store, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cateringStyles } from "@/data/catering";
import { CATERING_MIN_GUESTS, continueLabels, foodSubtotal, plannerMissing, standardGuests, type CateringOrder } from "@/lib/catering-order";
import { locations } from "@/data/locations";
import { eventTypes, serviceOptions } from "@/lib/catering-delivery";
import { DeliveryEstimate } from "./DeliveryEstimate";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import { verifyDeliveryAddress } from "@/lib/catering-address.functions";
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

const choice = "flex cursor-pointer items-start gap-3 rounded-lg border border-input bg-white p-3 text-sm has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/20";
const label = "text-sm font-semibold text-primary";
const step = "border-t border-border pt-6";

function Field({ id, text, optional, children }: { id: string; text: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={label}>{text}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export function CateringPlanner() {
  const { order, plannerOpen, update, openSection, cart } = useCateringOrder();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!plannerOpen) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [plannerOpen, order.style]);

  const verifyFn = useServerFn(verifyDeliveryAddress);
  const [verifyError, setVerifyError] = useState("");
  const verify = useMutation({
    mutationFn: (a: CateringOrder["address"]) => verifyFn({ data: { street: a.street, unit: a.unit, city: a.city, state: a.state, zip: a.zip } }),
    onSuccess: (r, a) => {
      if (r.ok) { setVerifyError(""); update({ address: a, distance: { miles: r.miles, verifiedAddress: r.formattedAddress } }); }
      else setVerifyError(r.message);
    },
    onError: () => setVerifyError("Address verification is temporarily unavailable. Please try again or call us."),
  });

  if (!plannerOpen) return null;
  const canVerify = !!order.address.street.trim() && !!order.address.city.trim() && /^[A-Za-z]{2}$/.test(order.address.state) && /^\d{5}(-\d{4})?$/.test(order.address.zip.trim());
  const setAddress = (patch: Partial<CateringOrder["address"]>) => { setVerifyError(""); update({ address: { ...order.address, ...patch }, distance: null }); };
  const missing = plannerMissing(order);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section ref={ref} id="catering-planner" aria-labelledby="catering-planner-heading" className="catering-planner-reveal mt-8 scroll-mt-24 space-y-6 rounded-2xl border border-border bg-cream p-5 md:p-8">
      <div>
        <h3 id="catering-planner-heading" className="text-2xl font-bold text-primary md:text-3xl">Let's Plan Your Catering</h3>
        <p className="mt-2 max-w-2xl text-muted-foreground">Tell us where and when, then build your menu. You can come back and edit these details at any time without losing your selections.</p>
      </div>

      <fieldset>
        <legend className="text-lg font-semibold text-primary">1. Event location</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className={choice}><input type="radio" name="fulfillment" checked={order.fulfillment === "delivery"} onChange={() => update({ fulfillment: "delivery" })} className="mt-1 accent-[var(--primary)]" /><Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /><span><span className="font-semibold">Catering Delivery</span><span className="block text-muted-foreground">We bring it to your event.</span></span></label>
          <label className={choice}><input type="radio" name="fulfillment" checked={order.fulfillment === "pickup"} onChange={() => update({ fulfillment: "pickup" })} className="mt-1 accent-[var(--primary)]" /><Store className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /><span><span className="font-semibold">Customer Pickup</span><span className="block text-muted-foreground">Collect from a Zaki location.</span></span></label>
        </div>
        {order.fulfillment === "delivery" && (
          <div className="mt-4 grid gap-4 sm:grid-cols-6">
            <div className="sm:col-span-4"><Field id="addr-street" text="Street address"><input id="addr-street" autoComplete="address-line1" value={order.address.street} onChange={(e) => setAddress({ street: e.target.value })} className={input} /></Field></div>
            <div className="sm:col-span-2"><Field id="addr-unit" text="Apartment, suite or floor" optional><input id="addr-unit" autoComplete="address-line2" value={order.address.unit} onChange={(e) => setAddress({ unit: e.target.value })} className={input} /></Field></div>
            <div className="sm:col-span-3"><Field id="addr-city" text="City"><input id="addr-city" autoComplete="address-level2" value={order.address.city} onChange={(e) => setAddress({ city: e.target.value })} className={input} /></Field></div>
            <div className="sm:col-span-1"><Field id="addr-state" text="State"><input id="addr-state" autoComplete="address-level1" maxLength={2} value={order.address.state} onChange={(e) => setAddress({ state: e.target.value.toUpperCase() })} className={input} /></Field></div>
            <div className="sm:col-span-2"><Field id="addr-zip" text="ZIP code"><input id="addr-zip" autoComplete="postal-code" inputMode="numeric" maxLength={10} value={order.address.zip} onChange={(e) => setAddress({ zip: e.target.value })} className={input} /></Field></div>
            <div className="flex flex-col gap-2 sm:col-span-6 sm:flex-row sm:items-center">
              <Button type="button" variant="outline" disabled={!canVerify || verify.isPending || !!order.distance} onClick={() => verify.mutate(order.address)} className="h-auto min-h-11 shrink-0 px-5 py-2.5">
                {verify.isPending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Verifying…</> : order.distance ? "Address Verified" : "Verify Address"}
              </Button>
              <p data-testid="address-status" role="status" className="min-w-0 text-sm">
                {order.distance ? <span className="flex items-start gap-1.5 text-primary"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{order.distance.verifiedAddress} · {order.distance.miles} mi driving</span>
                  : verifyError ? <span className="text-destructive">{verifyError}</span>
                  : <span className="text-muted-foreground">Enter the full address, then verify it to calculate delivery.</span>}
              </p>
            </div>
            <div className="sm:col-span-6"><Field id="addr-notes" text="Delivery instructions" optional><input id="addr-notes" value={order.address.instructions} onChange={(e) => update({ address: { ...order.address, instructions: e.target.value } })} placeholder="Loading dock, parking, building access" className={input} /></Field></div>
          </div>
        )}
        {order.fulfillment === "pickup" && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Pickup location">
            {locations.map((l) => (
              <label key={l.id} className={choice}><input type="radio" name="pickup-location" checked={order.pickupLocation === l.id} onChange={() => update({ pickupLocation: l.id })} className="mt-1 accent-[var(--primary)]" /><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /><span><span className="font-semibold">{l.name}</span><span className="block text-muted-foreground">{l.address} {l.cityStateZip}</span></span></label>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className={step}>
        <legend className="text-lg font-semibold text-primary">2. Event details</legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <Field id="event-date" text="Event date"><input id="event-date" type="date" min={today} value={order.eventDate} onChange={(e) => update({ eventDate: e.target.value })} className={input} /></Field>
          <Field id="event-time" text="Event time"><input id="event-time" type="time" value={order.eventTime} onChange={(e) => update({ eventTime: e.target.value })} className={input} /></Field>
          <Field id="event-type" text="Type of event">
            <select id="event-type" value={order.eventType} onChange={(e) => update({ eventType: e.target.value })} className={input}>
              <option value="">Select…</option>
              {eventTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <NumberField id="planner-guests" label="Number of guests" value={order.guests} min={CATERING_MIN_GUESTS} onChange={(guests) => update({ guests })} icon={<Users className="h-4 w-4" aria-hidden />} />
          <NumberField id="planner-vegetarian" label="Vegetarian guests" value={order.vegetarian} min={0} onChange={(vegetarian) => update({ vegetarian })} icon={<Leaf className="h-4 w-4" aria-hidden />} />
          <NumberField id="planner-vegan" label="Vegan guests" value={order.vegan} min={0} onChange={(vegan) => update({ vegan })} icon={<Sprout className="h-4 w-4" aria-hidden />} />
        </div>
        <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
          Minimum {CATERING_MIN_GUESTS} guests · <span data-testid="standard-guests" className="font-semibold text-primary">{standardGuests(order)} standard</span>, {order.vegetarian} vegetarian, {order.vegan} vegan
        </p>
        <div className="mt-4">
          <Field id="planner-notes" text="Other dietary requirements" optional>
            <textarea id="planner-notes" rows={2} maxLength={500} value={order.dietaryNotes} onChange={(e) => update({ dietaryNotes: e.target.value })} placeholder="Gluten-free requests, food allergies or other needs" className={input} />
          </Field>
        </div>
      </fieldset>

      {order.fulfillment === "delivery" && (
        <fieldset className={step}>
          <legend className="text-lg font-semibold text-primary">3. Service</legend>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            {serviceOptions.map((o) => (
              <label key={o.id} className={choice}><input type="radio" name="service" checked={order.service === o.id} onChange={() => update({ service: o.id })} className="mt-1 accent-[var(--primary)]" /><span><span className="font-semibold">{o.title}</span><span className="block text-muted-foreground">{o.description}</span><span className="mt-1 block text-xs font-medium text-foreground">Service charge: Subject to Confirmation</span></span></label>
            ))}
          </div>
        </fieldset>
      )}

      {order.fulfillment && (
        <div className={step}>
          <h4 className="text-lg font-semibold text-primary">{order.fulfillment === "delivery" ? "4." : "3."} Estimated charges</h4>
          <DeliveryEstimate order={order} foodSubtotal={foodSubtotal(cart)} />
        </div>
      )}

      <fieldset className={step}>
        <legend className="text-lg font-semibold text-primary">Catering style</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {cateringStyles.map((s) => (
            <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-white px-3 py-3 text-sm font-medium has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/20">
              <input type="radio" name="planner-style" value={s.id} checked={order.style === s.id} onChange={() => update({ style: s.id })} className="accent-[var(--primary)]" />
              {s.title}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <Button type="button" disabled={missing.length > 0} onClick={() => openSection(order.style)} data-catering-continue={order.style} className="h-auto min-h-11 px-6 py-3">{continueLabels[order.style]}</Button>
        {missing.length > 0 && <p data-testid="planner-missing" className="text-sm text-muted-foreground">Still needed: {missing.join(", ")}</p>}
      </div>
    </section>
  );
}
