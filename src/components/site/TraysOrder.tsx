import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { trayProducts, type TrayCategory, type TrayProduct } from "@/data/catering";
import {
  lineSubtotal, recommendTrays, trayCartProduct, trayLineId, trayPrice, trayYield,
  type TraySize,
} from "@/lib/catering-order";
import { useCateringOrder } from "./CateringOrderContext";
import { QuantityControl } from "./BoxedMealsOrder";

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
type Filter = "all" | TrayCategory | "vegetarian";
const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All Products" },
  { id: "proteins", label: "Proteins" },
  { id: "dips", label: "Dips & Appetizers" },
  { id: "salads-sides", label: "Salads & Sides" },
  { id: "desserts", label: "Desserts" },
  { id: "vegetarian", label: "Vegetarian" },
];

function TrayCard({ p }: { p: TrayProduct }) {
  const { order, cart, setQuantity } = useCateringOrder();
  const inCart = (s: TraySize) => cart[trayLineId(p.id, s)]?.quantity ?? 0;
  const [qty, setQty] = useState({ full: inCart("full"), half: inCart("half") });
  useEffect(() => setQty({ full: inCart("full"), half: inCart("half") }), [cart]); // eslint-disable-line react-hooks/exhaustive-deps
  const subtotal = lineSubtotal({ unitPrice: trayPrice(p, "full"), quantity: qty.full }) + lineSubtotal({ unitPrice: trayPrice(p, "half"), quantity: qty.half });
  const dirty = qty.full !== inCart("full") || qty.half !== inCart("half");
  const added = !dirty && inCart("full") + inCart("half") > 0;
  const rec = p.unit === "servings" ? recommendTrays(order.guests, p.fullYield) : null;
  const add = () => {
    (["full", "half"] as const).forEach((s) => {
      const prod = trayCartProduct(p, s);
      setQuantity(prod, qty[s], { traySize: s, servingSize: prod.servingSize, servingUnit: prod.servingUnit });
    });
  };
  const size = (s: TraySize) => (
    <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-3">
      <div className="min-w-0 text-sm leading-5">
        <p className="font-semibold text-primary">{s === "full" ? "Full" : "Half"} Tray — {money(trayPrice(p, s))}</p>
        <p className="text-muted-foreground">{trayYield(p, s)} {p.unit}</p>
      </div>
      <QuantityControl name={`${p.name} ${s} tray`} value={qty[s]} onChange={(n) => setQty((q) => ({ ...q, [s]: Math.max(0, n) }))} />
    </div>
  );
  // Subgrid rows keep photo, name, labels, description, both size rows, recommendation, subtotal and button aligned across cards.
  return (
    <li id={`tray-card-${p.id}`} data-tray-product={p.id} className="row-span-9 grid min-w-0 scroll-mt-28 grid-rows-subgrid gap-0 overflow-hidden rounded-lg border border-border bg-white">
      <img src={p.image ?? ""} alt={p.name} width={1536} height={1024} loading="lazy" className="aspect-[4/3] w-full bg-white object-contain p-2" />
      <h4 className="flex min-h-12 items-start px-4 pt-3 text-lg leading-6 text-primary">{p.name}</h4>
      <div className="flex flex-wrap content-start gap-1.5 px-4 pt-2">
        {p.labels.map((l) => (
          <span key={l} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${l === "Vegetarian" ? "bg-accent/10 text-accent" : l === "Halal" ? "bg-gold/15 text-foreground" : "bg-muted text-muted-foreground"}`}>{l}</span>
        ))}
      </div>
      <p className="min-h-[5rem] px-4 pt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
      <div className="border-t border-border/60 px-4 pt-3">{size("full")}</div>
      <div className="px-4 pt-2.5">{size("half")}</div>
      <p className="min-h-5 px-4 pt-2.5 text-xs text-muted-foreground">
        {rec ? `For ${order.guests} servings: ${rec.full} full${rec.half ? ` + ${rec.half} half` : ""} ${rec.full + rec.half === 1 ? "tray" : "trays"}` : "\u00a0"}
      </p>
      <p className="px-4 pt-2 text-right text-sm text-muted-foreground">Subtotal <span data-testid={`tray-subtotal-${p.id}`} className="font-semibold text-primary">{money(subtotal)}</span></p>
      <div className="px-4 pt-3 pb-4">
        <Button type="button" disabled={!dirty} onClick={add} className="h-auto min-h-11 w-full whitespace-normal py-2.5">
          {added ? "Added to Catering Order" : inCart("full") + inCart("half") > 0 ? "Update Catering Order" : "Add to Catering Order"}
        </Button>
      </div>
    </li>
  );
}

export function TraysOrder() {
  const { activeSection } = useCateringOrder();
  const [filter, setFilter] = useState<Filter>("all");
  if (activeSection !== "build-your-own-trays") return null;
  const shown = trayProducts.filter((p) => filter === "all" || (filter === "vegetarian" ? p.vegetarian : p.category === filter));

  return (
    <section id="trays-order" aria-labelledby="trays-heading" className="catering-planner-reveal">
      <div>
        <h3 id="trays-heading" className="text-xl font-bold text-primary md:text-2xl">Build Your Own Catering Menu</h3>
        <p className="mt-1 text-sm text-muted-foreground">Mix and match full and half trays of proteins, dips, salads, sides and desserts.</p>
      </div>

      <div role="group" aria-label="Filter tray products" className="mt-4 flex gap-2 overflow-x-auto pb-1 md:flex-wrap">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
            className="shrink-0 rounded-full border border-primary/30 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/5 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
            {f.label}
          </button>
        ))}
      </div>

      <ul data-testid="tray-grid" className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((p) => <TrayCard key={p.id} p={p} />)}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">Special dietary requirements and food allergies must be confirmed by the Zaki catering team.</p>
    </section>
  );
}
