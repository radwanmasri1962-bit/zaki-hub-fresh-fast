import { useEffect, useState } from "react";
import { MapPin, Minus, Plus, Store, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATERING_MIN_GUESTS, dayOfWeek, type CateringOrder } from "@/lib/catering-order";
import { locations } from "@/data/locations";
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

function Field({ id, text, optional, children }: { id: string; text: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={label}>{text}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

/** Stage 1: guests, date/time, delivery or pickup and address verification only. */
export function EventDetailsStage() {
  const { order, update } = useCateringOrder();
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

  const canVerify = !!order.address.street.trim() && !!order.address.city.trim() && /^[A-Za-z]{2}$/.test(order.address.state) && /^\d{5}(-\d{4})?$/.test(order.address.zip.trim());
  const setAddress = (patch: Partial<CateringOrder["address"]>) => { setVerifyError(""); update({ address: { ...order.address, ...patch }, distance: null }); };
  const today = new Date().toISOString().slice(0, 10);
  const weekday = dayOfWeek(order.eventDate);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField id="planner-guests" label="Number of guests" value={order.guests} min={CATERING_MIN_GUESTS} onChange={(guests) => update({ guests })} icon={<Users className="h-4 w-4" aria-hidden />} />
        <Field id="event-date" text="Event date">
          <input id="event-date" type="date" min={today} value={order.eventDate} onChange={(e) => update({ eventDate: e.target.value })} className={input} />
          <p data-testid="event-weekday" className="mt-1 min-h-5 text-xs font-medium text-primary">{weekday}</p>
        </Field>
        <Field id="event-time" text="Event time"><input id="event-time" type="time" value={order.eventTime} onChange={(e) => update({ eventTime: e.target.value })} className={input} /></Field>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">Minimum {CATERING_MIN_GUESTS} guests.</p>

      <fieldset>
        <legend className={label}>Delivery or pickup</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className={choice}><input type="radio" name="fulfillment" checked={order.fulfillment === "delivery"} onChange={() => update({ fulfillment: "delivery" })} className="mt-1 accent-[var(--primary)]" /><Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /><span><span className="font-semibold">Catering Delivery</span><span className="block text-muted-foreground">We bring it to your event.</span></span></label>
          <label className={choice}><input type="radio" name="fulfillment" checked={order.fulfillment === "pickup"} onChange={() => update({ fulfillment: "pickup", service: null })} className="mt-1 accent-[var(--primary)]" /><Store className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /><span><span className="font-semibold">Customer Pickup</span><span className="block text-muted-foreground">Collect from a Zaki location.</span></span></label>
        </div>
      </fieldset>

      {order.fulfillment === "delivery" && (
        <div className="grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-4"><Field id="addr-street" text="Street address"><input id="addr-street" autoComplete="address-line1" value={order.address.street} onChange={(e) => setAddress({ street: e.target.value })} className={input} /></Field></div>
          <div className="sm:col-span-2"><Field id="addr-unit" text="Suite or floor" optional><input id="addr-unit" autoComplete="address-line2" value={order.address.unit} onChange={(e) => setAddress({ unit: e.target.value })} className={input} /></Field></div>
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
                : <span className="text-muted-foreground">Verify the address to calculate the delivery charge.</span>}
            </p>
          </div>
        </div>
      )}
      {order.fulfillment === "pickup" && (
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Pickup location">
          {locations.map((l) => (
            <label key={l.id} className={choice}><input type="radio" name="pickup-location" checked={order.pickupLocation === l.id} onChange={() => update({ pickupLocation: l.id })} className="mt-1 accent-[var(--primary)]" /><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /><span><span className="font-semibold">{l.name}</span><span className="block text-muted-foreground">{l.address} {l.cityStateZip}</span></span></label>
          ))}
        </div>
      )}
    </div>
  );
}

export const plannerInput = input;
export { Field };
