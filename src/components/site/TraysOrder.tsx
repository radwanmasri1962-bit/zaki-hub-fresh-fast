import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trayProducts, type TrayCategory, type TrayProduct } from "@/data/catering";
import {
  CATERING_MIN_GUESTS, cartLines, cartSubtotal, foodSubtotal, lineSubtotal, recommendTrays, trayCartProduct, trayLineId, trayPrice, trayServings, trayYield,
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
  const { order, cart, removeLine, activeSection, backToCategories } = useCateringOrder();
  const [filter, setFilter] = useState<Filter>("all");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const open = activeSection === "build-your-own-trays";
  useEffect(() => {
    if (!open) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [open]);
  if (!open) return null;

  const trayLines = [...cartLines(cart, "full-trays"), ...cartLines(cart, "half-trays")];
  const shown = trayProducts.filter((p) => filter === "all" || (filter === "vegetarian" ? p.vegetarian : p.category === filter));
  const proteinShort = trayProducts.filter((p) => p.category === "proteins").reduce((sum, p) => {
    const f = cart[trayLineId(p.id, "full")]?.quantity ?? 0, h = cart[trayLineId(p.id, "half")]?.quantity ?? 0;
    return sum + (p.unit === "servings" ? trayServings(f, h, p.fullYield) : 0);
  }, 0);
  const edit = (lineId: string) => {
    const productId = lineId.split("--")[0];
    setFilter("all");
    requestAnimationFrame(() => document.getElementById(`tray-card-${productId}`)?.scrollIntoView({ block: "start" }));
  };

  return (
    <section ref={ref} id="trays-order" aria-labelledby="trays-heading" className="catering-planner-reveal mt-10 scroll-mt-24">
      <div className="text-center">
        <h3 id="trays-heading" className="text-2xl font-bold text-primary md:text-3xl">Build Your Own Catering Menu</h3>
        <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">Choose your favorite Mediterranean proteins, dips, salads, sides and desserts. Mix and match full and half trays to create your own catering spread.</p>
        <p className="mt-2 font-semibold text-primary">Minimum catering order: {CATERING_MIN_GUESTS} guests</p>
      </div>

      <div role="group" aria-label="Filter tray products" className="mt-6 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:justify-center">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
            className="shrink-0 rounded-full border border-primary/30 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/5 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <ul data-testid="tray-grid" className="grid gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((p) => <TrayCard key={p.id} p={p} />)}
          </ul>
          <p className="text-sm text-muted-foreground">Special dietary requirements and food allergies must be confirmed by the Zaki catering team.</p>
        </div>

        <aside aria-labelledby="trays-summary-heading" className="z-20 h-fit rounded-xl border border-border bg-cream p-4 shadow-card max-lg:sticky max-lg:bottom-3 max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:sticky lg:top-24 lg:p-5 lg:shadow-none">
          <button type="button" aria-expanded={summaryOpen} aria-controls="trays-summary-body" onClick={() => setSummaryOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 text-left lg:pointer-events-none">
            <h4 id="trays-summary-heading" className="text-lg text-primary">Your Order</h4>
            <span className="flex items-center gap-2 text-sm font-bold text-primary lg:hidden">{money(foodSubtotal(cart))}<ChevronUp className={`h-4 w-4 transition-transform ${summaryOpen ? "" : "rotate-180"}`} aria-hidden /></span>
          </button>
          <div id="trays-summary-body" className={`${summaryOpen ? "block" : "hidden"} max-h-[60vh] overflow-y-auto lg:block lg:max-h-none lg:overflow-visible`}>
          <p className="mt-1 text-sm text-muted-foreground">{order.guests} guests · {order.vegetarian} vegetarian · {order.vegan} vegan</p>
          {trayLines.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No trays added yet.</p>
          ) : (
            <ul data-testid="tray-summary-lines" className="mt-3 space-y-3 text-sm">
              {trayLines.map((l) => (
                <li key={l.id} className="border-b border-border pb-3">
                  <div className="flex justify-between gap-2"><span className="min-w-0 font-medium">{l.quantity} × {l.name}</span><span className="shrink-0 font-semibold">{money(lineSubtotal(l))}</span></div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-muted-foreground">
                    <span>{money(l.unitPrice)} each · {(l.servingSize ?? 0) * l.quantity} {l.servingUnit}</span>
                    <span className="flex shrink-0 gap-1">
                      <button type="button" aria-label={`Edit ${l.name}`} onClick={() => edit(l.id)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-primary/5"><Pencil className="h-3.5 w-3.5" aria-hidden /></button>
                      <button type="button" aria-label={`Remove ${l.name}`} onClick={() => removeLine(l.id)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-primary/5"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-3 space-y-2 text-sm" aria-live="polite">
            <div className="flex justify-between"><dt>Trays subtotal</dt><dd data-testid="trays-subtotal" className="font-semibold">{money(cartSubtotal(cart, "full-trays") + cartSubtotal(cart, "half-trays"))}</dd></div>
            <div className="flex justify-between border-t border-border pt-3 text-base"><dt className="font-semibold">Food subtotal</dt><dd data-testid="trays-food-subtotal" className="font-bold text-primary">{money(foodSubtotal(cart))}</dd></div>
          </dl>
          {trayLines.length > 0 && proteinShort > 0 && proteinShort < order.guests && (
            <p role="status" className="mt-3 flex gap-2 text-sm"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />Your chicken and gyro trays cover {proteinShort} of {order.guests} guests. Falafel and other trays can make up the rest.</p>
          )}
          {order.vegan > 0 && <p className="mt-3 text-sm text-muted-foreground">Vegan guests: the Zaki catering team will confirm suitable options.</p>}
          <p className="mt-3 text-xs text-muted-foreground">Delivery, service and tax are not included.</p>
          <Button type="button" variant="outline" onClick={backToCategories} className="mt-4 h-auto min-h-11 w-full whitespace-normal py-3">
            <ArrowLeft className="h-4 w-4" aria-hidden />Continue Building Your Order
          </Button>
          </div>
        </aside>
      </div>
    </section>
  );
}
