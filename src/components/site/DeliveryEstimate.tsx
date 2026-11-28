import { deliveryQuote, cateringDispatch } from "@/lib/catering-delivery";
import type { CateringOrder } from "@/lib/catering-order";

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Delivery charge display; never shows a fee without a verified driving distance. */
export function DeliveryEstimate({ order, foodSubtotal, compact }: { order: CateringOrder; foodSubtotal: number; compact?: boolean }) {
  if (!order.fulfillment) return null;
  const q = deliveryQuote({ fulfillment: order.fulfillment, miles: order.distance?.miles ?? null, guests: order.guests, foodSubtotal });
  const rows: [string, string][] = [];
  if (q.status === "pickup") rows.push(["Delivery", "No delivery charge (pickup)"]);
  if (q.status === "unverified") rows.push(["Delivery", "Pending address verification"]);
  if (q.status === "custom-quote") rows.push(["Delivery", `${q.miles} mi · Custom quotation required`]);
  if (q.status === "quoted") rows.push(["Delivery", `${money(q.fee)} · ${q.miles} mi (${q.zone.label.toLowerCase()})`]);
  if (order.fulfillment === "delivery") rows.push(["Service", "Subject to Confirmation"]);
  return (
    <div data-testid="delivery-estimate" className={compact ? "space-y-1.5 text-sm" : "mt-3 space-y-2 rounded-lg border border-border bg-white p-4 text-sm"}>
      {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><span>{k}</span><span className="text-right font-semibold">{v}</span></div>)}
      {q.status === "quoted" && (
        <p className={q.meetsMinimum ? "text-muted-foreground" : "text-destructive"}>
          Minimum food order for this distance: {money(q.minimumFood)}{!q.meetsMinimum && foodSubtotal > 0 ? ` — add ${money(q.shortBy)} more` : ""}
        </p>
      )}
      {!compact && q.status === "unverified" && (
        <p className="text-xs text-muted-foreground">Delivery charges are based on verified driving distance from {cateringDispatch.name}. We will never estimate a fee without it.</p>
      )}
    </div>
  );
}
