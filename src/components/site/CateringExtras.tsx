import { ArrowLeft, ArrowRight, Check, CupSoda, Droplet, Flame, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cateringExtras } from "@/data/catering";
import { CATERING_MIN_GUESTS, cartLines, complimentaryDisposables, foodSubtotal, lineSubtotal, orderSubtotals } from "@/lib/catering-order";
import { useCateringOrder } from "./CateringOrderContext";
import { DeliveryEstimate } from "./DeliveryEstimate";
import { QuantityControl } from "./BoxedMealsOrder";

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const icons = { soda: CupSoda, water: Droplet, warming: Flame };

/** Shared Drinks & Extras, shown after whichever food section is open. */
export function CateringExtras() {
  const { order, cart, setQuantity, removeLine, activeSection, backToCategories } = useCateringOrder();
  if (!activeSection) return null;
  const { groups, combined } = orderSubtotals(cart);
  const extrasLines = [...cartLines(cart, "beverages"), ...cartLines(cart, "extras")];
  const d = complimentaryDisposables(order.guests);
  const included = [`Disposable plates (${d.plates})`, `Disposable cutlery (${d.cutlery} sets)`, `Napkins (${d.napkins})`, "Serving utensils, where applicable"];

  return (
    <section id="catering-extras" aria-labelledby="catering-extras-heading" className="mt-12 scroll-mt-24 rounded-2xl border border-border bg-cream p-5 md:p-8">
      <h3 id="catering-extras-heading" className="text-2xl font-bold text-primary md:text-3xl">Complete Your Catering Order</h3>
      <p className="mt-2 max-w-2xl text-muted-foreground">Add refreshing beverages and warming equipment to complement your Mediterranean catering experience.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-white">
            {cateringExtras.map((x) => {
              const Icon = icons[x.icon];
              const qty = cart[x.id]?.quantity ?? 0;
              return (
                <li key={x.id} data-extra={x.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 sm:grid-cols-[auto_minmax(0,1fr)_8.5rem_5.5rem]">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-primary"><Icon className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{x.name} <span className="font-normal text-muted-foreground">— {money(x.unitPrice)} {x.unit}</span></p>
                    <p className="text-sm text-muted-foreground">{x.description}</p>
                  </div>
                  <div className="col-span-2 grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 sm:col-span-2 sm:grid-cols-[8.5rem_5.5rem]">
                    <QuantityControl name={x.name} value={qty} onChange={(n) => setQuantity(x, n)} />
                    <span data-testid={`extra-subtotal-${x.id}`} className="text-right font-semibold text-primary">{money(lineSubtotal({ unitPrice: x.unitPrice, quantity: qty }))}</span>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted-foreground">Warming kits are optional disposable kits. Professional chafing dishes, buffet setup and staffed service are arranged separately.</p>

          <div className="rounded-lg border border-border bg-white p-4">
            <h4 className="text-base font-semibold text-primary">Included with Your Catering Order</h4>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {included.map((i) => <li key={i} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />{i}</li>)}
            </ul>
            <p className="mt-2 text-xs text-muted-foreground">Complimentary, based on your {order.guests} guests.</p>
          </div>
        </div>

        <aside aria-labelledby="order-subtotals-heading" className="h-fit rounded-xl border border-border bg-white p-5">
          <h4 id="order-subtotals-heading" className="text-lg text-primary">Order Subtotal</h4>
          {extrasLines.length > 0 && (
            <ul data-testid="extras-lines" className="mt-3 space-y-2 border-b border-border pb-3 text-sm">
              {extrasLines.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-2">
                  <span className="min-w-0">{l.quantity} × {l.name}</span>
                  <span className="flex shrink-0 items-center gap-1 font-semibold">{money(lineSubtotal(l))}
                    <button type="button" aria-label={`Remove ${l.name}`} onClick={() => removeLine(l.id)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-primary/5"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-3 space-y-2 text-sm" aria-live="polite">
            {groups.length === 0 && <p className="text-muted-foreground">Nothing selected yet.</p>}
            {groups.map((g) => <div key={g.id} className="flex justify-between"><dt>{g.label}</dt><dd data-testid={`group-subtotal-${g.id}`} className="font-semibold">{money(g.subtotal)}</dd></div>)}
            <div className="flex justify-between border-t border-border pt-3 text-base"><dt className="font-semibold">Combined food & extras</dt><dd data-testid="combined-subtotal" className="font-bold text-primary">{money(combined)}</dd></div>
          </dl>
          <div className="mt-3 border-t border-border pt-3"><DeliveryEstimate compact order={order} foodSubtotal={foodSubtotal(cart)} /></div>
          <p className="mt-2 text-xs text-muted-foreground">Tax is not included. Drinks and extras do not count toward the {CATERING_MIN_GUESTS}-guest minimum.</p>
          <Button type="button" disabled className="mt-4 h-auto min-h-11 w-full whitespace-normal py-3 disabled:opacity-100">
            Continue to Delivery & Service Options<ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
          <p className="mt-1 text-center text-xs text-muted-foreground">Delivery and service options open soon.</p>
          <Button type="button" variant="outline" onClick={backToCategories} className="mt-3 h-auto min-h-11 w-full whitespace-normal py-3">
            <ArrowLeft className="h-4 w-4" aria-hidden />Continue Adding Food
          </Button>
        </aside>
      </div>
    </section>
  );
}
