import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { AlertCircle, ArrowLeft, ArrowRight, Check, ChevronUp, Flame, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BUFFET_PACKAGES_ACTIVE, cateringStyles, warmingKit } from "@/data/catering";
import { locations } from "@/data/locations";
import { eventTypes, serviceOptions } from "@/lib/catering-delivery";
import {
  addBeverageQuantity, beverageOptions, beverageProduct, cateringStages, dietaryWarnings, orderBlockers, orderEstimate,
  type CateringStageId,
} from "@/lib/catering-checkout";
import { BOXED_MEALS_MINIMUM, cartLines, dayOfWeek, lineSubtotal, plannerMissing, proteinLabels, type CartLine, type CateringStyleId, type Protein } from "@/lib/catering-order";
import { useCateringOrder } from "./CateringOrderContext";
import { EventDetailsStage, Field, NumberField, plannerInput as input } from "./CateringPlanner";
import { BoxedMealsOrder, QuantityControl } from "./BoxedMealsOrder";
import { BuffetOrder } from "./BuffetOrder";
import { TraysOrder } from "./TraysOrder";

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const ids = cateringStages.map((s) => s.id);

function Progress() {
  const { stage, goToStage } = useCateringOrder();
  const current = ids.indexOf(stage);
  return (
    <nav aria-label="Catering order progress">
      <ol className="flex gap-1 overflow-x-auto pb-1 sm:gap-2">
        {cateringStages.map((s, i) => (
          <li key={s.id} className="min-w-0 flex-1">
            <button type="button" onClick={() => goToStage(s.id)} aria-current={s.id === stage ? "step" : undefined}
              className={`flex w-full min-w-[3.25rem] flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-[11px] font-semibold leading-tight transition-colors sm:text-xs ${s.id === stage ? "text-primary" : i < current ? "text-primary/80 hover:bg-primary/5" : "text-muted-foreground hover:bg-primary/5"}`}>
              <span className={`grid h-7 w-7 place-items-center rounded-full border text-xs ${s.id === stage ? "border-primary bg-primary text-primary-foreground" : i < current ? "border-primary bg-primary/10 text-primary" : "border-border bg-white"}`}>
                {i < current ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
              </span>
              {s.label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function StageNav({ back, next, nextLabel, nextDisabled, extra }: { back?: CateringStageId; next?: CateringStageId; nextLabel?: string; nextDisabled?: boolean; extra?: React.ReactNode }) {
  const { goToStage } = useCateringOrder();
  return (
    <div className="mt-6 flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
      {back ? <Button type="button" variant="outline" onClick={() => goToStage(back)} className="h-auto min-h-11 px-5 py-2.5"><ArrowLeft className="h-4 w-4" aria-hidden />Back</Button> : <span />}
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        {extra}
        {next && <Button type="button" disabled={nextDisabled} onClick={() => goToStage(next)} className="h-auto min-h-11 whitespace-normal px-5 py-2.5">{nextLabel}<ArrowRight className="h-4 w-4" aria-hidden /></Button>}
      </div>
    </div>
  );
}

function EventStage() {
  const { order, goToStage } = useCateringOrder();
  const missing = plannerMissing(order);
  return (
    <>
      <EventDetailsStage />
      {missing.length > 0 && <p data-testid="planner-missing" className="mt-4 text-sm text-muted-foreground">Still needed: {missing.join(", ")}</p>}
      <StageNav next="food" nextLabel="Continue to Food" nextDisabled={missing.length > 0}
        extra={missing.length > 0 ? <Button type="button" variant="ghost" onClick={() => goToStage("food")} className="h-auto min-h-11 px-4 text-primary">Browse the menu first</Button> : null} />
    </>
  );
}

function FoodStage() {
  const { activeSection, openSection } = useCateringOrder();
  return (
    <>
      <div role="tablist" aria-label="Catering category" className="grid grid-cols-2 gap-1 rounded-xl bg-primary/5 p-1">
        {cateringStyles.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={activeSection === s.id} onClick={() => openSection(s.id)}
            className="min-h-11 rounded-lg px-2 py-2 text-xs font-semibold leading-tight text-primary transition-colors aria-selected:bg-primary aria-selected:text-primary-foreground sm:text-sm">
            {s.title}
          </button>
        ))}
      </div>
      <div className="mt-5">
        <BoxedMealsOrder />
        {BUFFET_PACKAGES_ACTIVE && <BuffetOrder />}
        <TraysOrder />
      </div>
      <StageNav back="event" next="extras" nextLabel="Continue to Drinks & Extras"
        extra={<Button type="button" variant="outline" onClick={() => document.getElementById("catering-order")?.scrollIntoView({ block: "start" })} className="h-auto min-h-11 px-5 py-2.5"><Plus className="h-4 w-4" aria-hidden />Add More Food</Button>} />
    </>
  );
}

function ExtrasStage() {
  const { order, cart, setQuantity } = useCateringOrder();
  const [bev, setBev] = useState<string>(beverageOptions[0].id);
  const [qty, setQty] = useState(order.guests);
  const add = () => {
    const p = beverageProduct(bev);
    if (p && qty > 0) setQuantity(p, addBeverageQuantity(cart, bev, qty));
  };
  const beverages = cartLines(cart, "beverages");
  return (
    <>
      <h3 className="text-xl font-bold text-primary md:text-2xl">Drinks & Extras</h3>
      <div className="mt-4 rounded-lg border border-border bg-white p-4">
        <p className="text-sm font-semibold text-primary">Beverages</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-end">
          <Field id="bev-select" text="Beverage">
            <select id="bev-select" value={bev} onChange={(e) => setBev(e.target.value)} className={input}>
              {beverageOptions.map((b) => <option key={b.id} value={b.id}>{b.name} — {money(b.unitPrice)}</option>)}
            </select>
          </Field>
          <Field id="bev-qty" text="Quantity">
            <input id="bev-qty" inputMode="numeric" value={qty || ""} onChange={(e) => setQty(Number(e.target.value.replace(/\D/g, "")) || 0)} className={`${input} text-center`} />
          </Field>
          <Button type="button" onClick={add} disabled={qty <= 0} className="h-auto min-h-11 px-5 py-2.5"><Plus className="h-4 w-4" aria-hidden />Add Beverage</Button>
        </div>
        {beverages.length > 0 && (
          <ul data-testid="beverage-lines" className="mt-3 divide-y divide-border text-sm">
            {beverages.map((l) => (
              <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-3 py-2">
                <span className="min-w-0 font-medium">{l.name} <span className="text-muted-foreground">· {money(l.unitPrice)} each</span></span>
                <QuantityControl name={l.name} value={l.quantity} onChange={(n) => setQuantity(l, n)} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-3 rounded-lg border border-border bg-white p-4 sm:grid-cols-[auto_minmax(0,1fr)_8.5rem]">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary"><Flame className="h-5 w-5" aria-hidden /></span>
        <div className="min-w-0">
          <p className="font-semibold text-primary">{warmingKit.name} <span className="font-normal text-muted-foreground">— {money(warmingKit.unitPrice)} {warmingKit.unit}</span></p>
          <p className="text-sm text-muted-foreground">Optional. {warmingKit.description}</p>
        </div>
        <div className="col-span-2 sm:col-span-1"><QuantityControl name={warmingKit.name} value={cart[warmingKit.id]?.quantity ?? 0} onChange={(n) => setQuantity(warmingKit, n)} /></div>
      </div>
      <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />Complimentary plates, cutlery and napkins for {order.guests} guests, plus serving utensils where applicable.</p>
      <StageNav back="food" next="service" nextLabel="Continue to Service"
        extra={<SkipButton />} />
    </>
  );
}

function SkipButton() {
  const { goToStage } = useCateringOrder();
  return <Button type="button" variant="ghost" onClick={() => goToStage("service")} className="h-auto min-h-11 px-4 text-primary">Skip Extras</Button>;
}

function ServiceStage() {
  const { order, update } = useCateringOrder();
  const selected = serviceOptions.find((o) => o.id === order.service);
  const pickup = locations.find((l) => l.id === order.pickupLocation);
  return (
    <>
      <h3 className="text-xl font-bold text-primary md:text-2xl">Service Options</h3>
      {order.fulfillment === "delivery" ? (
        <div className="mt-4 max-w-xl">
          <Field id="service-select" text="Service type">
            <select id="service-select" value={order.service ?? ""} onChange={(e) => update({ service: (e.target.value || null) as typeof order.service })} className={input}>
              <option value="">Select a service…</option>
              {serviceOptions.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
            </select>
          </Field>
          {selected && <p data-testid="service-description" className="mt-2 text-sm text-muted-foreground">{selected.description} <span className="font-medium text-foreground">Additional service charge: Subject to Confirmation.</span></p>}
          <p className="mt-3 text-xs text-muted-foreground">Standard delivery charges follow your verified driving distance and guest count.</p>
        </div>
      ) : order.fulfillment === "pickup" ? (
        <p className="mt-4 text-sm text-muted-foreground">Customer pickup{pickup ? ` from ${pickup.name}` : ""} — no delivery or service charges apply.</p>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">Choose delivery or pickup in Event Details to see service options.</p>
      )}
      <StageNav back="extras" next="requests" nextLabel="Continue to Special Requests" nextDisabled={order.fulfillment === "delivery" && !order.service} />
    </>
  );
}

function RequestsStage() {
  const { order, cart, update, goToStage } = useCateringOrder();
  const warnings = dietaryWarnings(order, cart);
  return (
    <>
      <h3 className="text-xl font-bold text-primary md:text-2xl">Special Requests</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Field id="event-type" text="Type of event" optional>
          <select id="event-type" value={order.eventType} onChange={(e) => update({ eventType: e.target.value })} className={input}>
            <option value="">Select…</option>
            {eventTypes.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <NumberField id="planner-vegetarian" label="Vegetarian guests" value={order.vegetarian} min={0} onChange={(vegetarian) => update({ vegetarian })} icon={null} />
        <NumberField id="planner-vegan" label="Vegan guests" value={order.vegan} min={0} onChange={(vegan) => update({ vegan })} icon={null} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Vegetarian and vegan guests together cannot exceed your {order.guests} guests.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Field id="planner-notes" text="Food allergies & dietary requirements" optional>
          <textarea id="planner-notes" rows={3} maxLength={500} value={order.dietaryNotes} onChange={(e) => update({ dietaryNotes: e.target.value })} className={input} />
        </Field>
        <Field id="addr-notes" text={order.fulfillment === "pickup" ? "Pickup instructions" : "Delivery & access instructions"} optional>
          <textarea id="addr-notes" rows={3} maxLength={500} value={order.address.instructions} onChange={(e) => update({ address: { ...order.address, instructions: e.target.value } })} placeholder="Loading dock, parking, building access" className={input} />
        </Field>
        <Field id="special-requests" text="Other special requests" optional>
          <textarea id="special-requests" rows={3} maxLength={1000} value={order.specialRequests} onChange={(e) => update({ specialRequests: e.target.value })} className={input} />
        </Field>
      </div>
      {warnings.length > 0 && (
        <div data-testid="dietary-warnings" className="mt-4 rounded-lg border border-gold/40 bg-white p-4 text-sm">
          <ul className="space-y-2">{warnings.map((w) => <li key={w} className="flex gap-2"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />{w}</li>)}</ul>
          <Button type="button" variant="link" onClick={() => goToStage("food")} className="mt-1 h-auto px-0 text-primary">Adjust food selection</Button>
        </div>
      )}
      <StageNav back="service" next="review" nextLabel="Continue to Review" />
    </>
  );
}

const customerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  company: z.string().trim().max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(30).regex(/^[\d\s()+.-]+$/, "Enter a valid phone number"),
});

function ReviewStage() {
  const { order, cart, update } = useCateringOrder();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const blockers = orderBlockers(order, cart);
  const c = order.customer;
  const set = (patch: Partial<typeof c>) => update({ customer: { ...c, ...patch } });
  const pickup = locations.find((l) => l.id === order.pickupLocation);
  const service = serviceOptions.find((o) => o.id === order.service);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = customerSchema.safeParse(c);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const i of parsed.error.issues) next[String(i.path[0])] = i.message;
      setErrors(next);
      toast.error("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    if (blockers.length) { toast.error("Please complete the items listed above."); return; }
    toast.info("Online catering requests aren't connected yet. Please call our catering team to place this order.");
  };
  const err = (k: string) => (errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null);
  const rows: [string, string][] = [
    ["Guests", `${order.guests} (${order.vegetarian} vegetarian, ${order.vegan} vegan)`],
    ["Date & time", order.eventDate ? `${dayOfWeek(order.eventDate)}, ${order.eventDate}${order.eventTime ? ` at ${order.eventTime}` : ""}` : "Not set"],
    ["Fulfillment", order.fulfillment === "delivery" ? `Delivery to ${order.distance?.verifiedAddress ?? "unverified address"}` : order.fulfillment === "pickup" ? `Pickup${pickup ? ` · ${pickup.name}` : ""}` : "Not set"],
  ];
  if (order.fulfillment === "delivery") rows.push(["Service", service?.title ?? "Not selected"]);
  if (order.eventType) rows.push(["Event type", order.eventType]);
  if (order.dietaryNotes.trim()) rows.push(["Dietary notes", order.dietaryNotes.trim()]);
  if (order.address.instructions.trim()) rows.push(["Instructions", order.address.instructions.trim()]);
  if (order.specialRequests.trim()) rows.push(["Special requests", order.specialRequests.trim()]);
  return (
    <form onSubmit={submit} noValidate>
      <h3 className="text-xl font-bold text-primary md:text-2xl">Review & Your Details</h3>
      <dl data-testid="review-event" className="mt-4 grid gap-x-6 gap-y-2 rounded-lg border border-border bg-white p-4 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]">
        {rows.map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold text-primary">{k}</dt><dd className="min-w-0 break-words text-muted-foreground">{v}</dd></div>)}
      </dl>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field id="cust-name" text="Name"><input id="cust-name" autoComplete="name" value={c.name} onChange={(e) => set({ name: e.target.value })} maxLength={100} className={input} />{err("name")}</Field>
        <Field id="cust-company" text="Company or organization" optional><input id="cust-company" autoComplete="organization" value={c.company} onChange={(e) => set({ company: e.target.value })} maxLength={120} className={input} /></Field>
        <Field id="cust-email" text="Email"><input id="cust-email" type="email" autoComplete="email" value={c.email} onChange={(e) => set({ email: e.target.value })} maxLength={255} className={input} />{err("email")}</Field>
        <Field id="cust-phone" text="Telephone"><input id="cust-phone" type="tel" autoComplete="tel" value={c.phone} onChange={(e) => set({ phone: e.target.value })} maxLength={30} className={input} />{err("phone")}</Field>
      </div>
      {blockers.length > 0 && (
        <div data-testid="order-blockers" className="mt-4 rounded-lg border border-destructive/30 bg-white p-4 text-sm">
          <p className="font-semibold text-destructive">Before submitting:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">{blockers.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <BackTo stage="requests" />
        <Button type="submit" className="h-auto min-h-11 px-6 py-3">Submit Catering Request</Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Your request is reviewed by our catering team before anything is confirmed or charged.</p>
    </form>
  );
}

function BackTo({ stage }: { stage: CateringStageId }) {
  const { goToStage } = useCateringOrder();
  return <Button type="button" variant="outline" onClick={() => goToStage(stage)} className="h-auto min-h-11 px-5 py-2.5"><ArrowLeft className="h-4 w-4" aria-hidden />Back</Button>;
}

function lineDetail(l: CartLine) {
  if (l.section === "buffet-packages") return `${l.quantity} guests × ${money(l.unitPrice)}${l.proteins?.length ? ` · ${l.proteins.map((p) => proteinLabels[p as Protein]).join(", ")}` : ""}`;
  return `${l.quantity} × ${money(l.unitPrice)}`;
}
const sectionStyle = (l: CartLine): CateringStyleId => (l.section === "boxed-meals" ? "boxed-meals" : l.section === "buffet-packages" ? "buffet-packages" : "build-your-own-trays");

/** One shared live order summary for every stage: sticky sidebar on desktop, collapsible bar on mobile. */
function OrderSummary() {
  const { order, cart, removeLine, openSection, goToStage } = useCateringOrder();
  const [open, setOpen] = useState(false);
  const e = orderEstimate(order, cart);
  const food = cartLines(cart).filter((l) => l.section !== "beverages" && l.section !== "extras");
  const extras = [...cartLines(cart, "beverages"), ...cartLines(cart, "extras")];
  const meals = food.filter((l) => l.section === "boxed-meals").reduce((s, l) => s + l.quantity, 0);
  const boxedShort = food.length > 0 && food.every((l) => l.section === "boxed-meals") && meals < BOXED_MEALS_MINIMUM;
  const service = serviceOptions.find((o) => o.id === order.service);
  const d = e.delivery;
  const deliveryText = !d ? "Choose delivery or pickup" : d.status === "pickup" ? "Pickup · $0.00" : d.status === "unverified" ? "Pending address verification" : d.status === "custom-quote" ? `${d.miles} mi · Custom quote` : `${money(d.fee)}`;
  const Line = ({ l }: { l: CartLine }) => (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 py-2">
      <span className="min-w-0 font-medium leading-5">{l.name}</span>
      <span className="text-right font-semibold tabular-nums">{money(lineSubtotal(l))}</span>
      <span className="min-w-0 text-xs text-muted-foreground">{lineDetail(l)}</span>
      <span className="flex justify-end gap-0.5">
        {l.section !== "beverages" && l.section !== "extras" && <button type="button" aria-label={`Edit ${l.name}`} onClick={() => openSection(sectionStyle(l))} className="grid h-7 w-7 place-items-center rounded-full text-primary hover:bg-primary/5"><Pencil className="h-3.5 w-3.5" aria-hidden /></button>}
        {(l.section === "beverages" || l.section === "extras") && <button type="button" aria-label={`Edit ${l.name}`} onClick={() => goToStage("extras")} className="grid h-7 w-7 place-items-center rounded-full text-primary hover:bg-primary/5"><Pencil className="h-3.5 w-3.5" aria-hidden /></button>}
        <button type="button" aria-label={`Remove ${l.name}`} onClick={() => removeLine(l.id)} className="grid h-7 w-7 place-items-center rounded-full text-destructive hover:bg-destructive/5"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
      </span>
    </li>
  );
  const Row = ({ k, v, id, strong, pending }: { k: string; v: string; id?: string; strong?: boolean; pending?: boolean }) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
      <dt className={strong ? "font-semibold" : ""}>{k}</dt>
      <dd data-testid={id} className={`text-right tabular-nums ${strong ? "text-base font-bold text-primary" : pending ? "text-xs font-medium text-muted-foreground" : "font-semibold"}`}>{v}</dd>
    </div>
  );
  return (
    <aside aria-labelledby="order-summary-heading" className="z-20 h-fit rounded-xl border border-border bg-cream p-4 shadow-card max-lg:sticky max-lg:bottom-3 max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:sticky lg:top-24 lg:p-5 lg:shadow-none">
      <button type="button" aria-expanded={open} aria-controls="order-summary-body" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 text-left lg:pointer-events-none">
        <h3 id="order-summary-heading" className="text-lg text-primary">Your Order</h3>
        <span className="flex items-center gap-2 text-sm font-bold text-primary lg:hidden">{money(e.estimatedTotal)}<ChevronUp className={`h-4 w-4 transition-transform ${open ? "" : "rotate-180"}`} aria-hidden /></span>
      </button>
      <div id="order-summary-body" className={`${open ? "block" : "hidden"} max-h-[60vh] overflow-y-auto lg:block lg:max-h-[calc(100vh-8rem)]`}>
        <p className="mt-1 text-sm text-muted-foreground">{order.guests} guests{order.eventDate ? ` · ${dayOfWeek(order.eventDate)}` : ""}{service ? ` · ${service.title}` : ""}</p>
        {food.length === 0 && extras.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nothing added yet.</p> : (
          <ul data-testid="summary-lines" className="mt-2 divide-y divide-border border-y border-border text-sm">
            {food.map((l) => <Line key={l.id} l={l} />)}
            {extras.map((l) => <Line key={l.id} l={l} />)}
          </ul>
        )}
        {boxedShort && <p role="status" className="mt-2 flex gap-2 text-xs text-destructive"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />Minimum {BOXED_MEALS_MINIMUM} boxed meals ({meals} selected).</p>}
        {d?.status === "quoted" && !d.meetsMinimum && food.length > 0 && <p className="mt-2 text-xs text-destructive">Delivery minimum food order: {money(d.minimumFood)} — add {money(d.shortBy)} more.</p>}
        <dl className="mt-3 space-y-1.5 text-sm" aria-live="polite">
          <Row k="Food subtotal" v={money(e.food)} id="summary-food" />
          <Row k="Beverages & extras" v={money(e.extras)} id="summary-extras" />
          <Row k="Delivery" v={deliveryText} id="summary-delivery" pending={e.deliveryFee == null} />
          {order.fulfillment === "delivery" && <Row k="Service charge" v="Subject to Confirmation" pending />}
          <Row k="Tax" v="Calculated at confirmation" pending />
          <div className="border-t border-border pt-2"><Row k="Estimated total" v={money(e.estimatedTotal)} id="summary-total" strong /></div>
        </dl>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Estimate only — includes confirmed charges. {e.pending.length ? `Not yet included: ${e.pending.join("; ")}.` : ""} Final price is confirmed by our catering team.</p>
      </div>
    </aside>
  );
}

const stages: Record<CateringStageId, () => React.JSX.Element> = {
  event: EventStage, food: FoodStage, extras: ExtrasStage, service: ServiceStage, requests: RequestsStage, review: ReviewStage,
};

export function CateringJourney() {
  const { stage } = useCateringOrder();
  const Stage = stages[stage];
  const title = cateringStages.find((s) => s.id === stage)?.label ?? "";
  return (
    <section id="catering-order" aria-labelledby="catering-order-heading" className="mt-10 scroll-mt-20 rounded-2xl border border-border bg-cream/60 p-4 md:p-6">
      <h2 id="catering-order-heading" className="sr-only">Build your catering order</h2>
      <Progress />
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div key={stage} className="catering-planner-reveal min-w-0 rounded-xl bg-background p-4 md:p-6" aria-label={title} role="region">
          {stage === "event" && <h3 className="mb-4 text-xl font-bold text-primary md:text-2xl">Event Details</h3>}
          <Stage />
        </div>
        <OrderSummary />
      </div>
    </section>
  );
}
