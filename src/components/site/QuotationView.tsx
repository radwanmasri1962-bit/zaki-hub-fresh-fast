import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Pencil, Printer, Send } from "lucide-react";
import logo from "@/assets/zaki-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { cateringAllergenNotice, warmingKit } from "@/data/catering";
import { locations } from "@/data/locations";
import { sendCateringQuotation } from "@/lib/catering-quote.functions";
import {
  cateringQuoteConfig as config, computeQuote, deliveryText, formatEventDate, formatEventTime, money, quotationDisclaimer, quoteBlockers, serviceLabels,
} from "@/lib/catering-quote";
import { useCateringQuote } from "./CateringQuoteContext";

const company = { name: "Zaki Mediterranean Grill", address: "Budd Dairy Food Hall, 1086 N. 4th St., Columbus, OH 43201", phone: "614-270-6291", email: "radwan@jaraai.co", web: "eatzakigrill.com" };
const panelTitle = "text-[11px] font-bold uppercase tracking-[0.14em] text-primary";

function Sheet() {
  const { request: r, distance, issued } = useCateringQuote();
  const q = computeQuote(r, distance?.miles ?? null);
  const pickup = locations.find((l) => l.id === r.pickupLocation);
  const address = `${r.address.street}${r.address.unit ? `, ${r.address.unit}` : ""}, ${r.address.city}, ${r.address.state} ${r.address.zip}`;
  const created = issued ? new Date(issued.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: config.timeZone }) : "";
  const Money = ({ k, v, strong, note }: { k: string; v: string; strong?: boolean; note?: boolean }) => (
    <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 ${strong ? "mt-1 border-t-2 border-primary pt-2 text-base font-bold text-primary" : ""}`}>
      <dt>{k}</dt><dd className={`text-right tabular-nums ${note ? "text-xs italic text-muted-foreground" : strong ? "" : "font-semibold"}`}>{v}</dd>
    </div>
  );
  return (
    <article data-testid="quotation-sheet" className="quotation-sheet mx-auto w-full max-w-[210mm] rounded-lg border border-border bg-white p-6 text-sm text-foreground shadow-card sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-primary pb-5">
        <div className="min-w-0">
          <img src={logo.url} alt="Zaki Mediterranean Grill" className="h-16 w-auto" />
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{company.address}<br />{company.phone} · {company.email} · {company.web}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tracking-[0.12em] text-primary">QUOTATION</p>
          <p className="mt-1 text-xs text-muted-foreground">Reference</p>
          <p data-testid="quotation-reference" className="font-bold tabular-nums">{issued?.reference}</p>
          <p className="mt-1 text-xs text-muted-foreground">Quote date: <span className="font-semibold text-foreground">{created}</span></p>
          <p className="mt-1 inline-block rounded-full bg-gold/25 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide">Pending confirmation</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 print:grid-cols-2">
        <div className="rounded-md border-l-4 border-gold bg-cream/70 p-3">
          <p className={panelTitle}>Prepared for</p>
          <p className="mt-1 font-semibold">{r.customer.name}</p>
          {r.customer.company && <p>{r.customer.company}</p>}
          <p className="break-words">{r.customer.email}</p>
          <p>{r.customer.phone}</p>
        </div>
        <div className="rounded-md border-l-4 border-primary bg-cream/70 p-3">
          <p className={panelTitle}>Event</p>
          <p className="mt-1 font-semibold">{formatEventDate(r.eventDate)} · {formatEventTime(r.eventTime)}</p>
          <p>{r.guests} guests · {r.service ? serviceLabels[r.service] : ""}</p>
          {r.service === "pickup" ? <p>{pickup?.name}, {pickup?.address} {pickup?.cityStateZip}</p> : <p className="break-words">{address}</p>}
        </div>
      </div>

      <table className="mt-5 w-full border-collapse text-left">
        <thead>
          <tr className="bg-primary text-xs uppercase tracking-wide text-primary-foreground">
            <th className="p-2 font-semibold">Product description</th><th className="p-2 font-semibold">Size or variation</th>
            <th className="p-2 text-right font-semibold">Quantity</th><th className="p-2 text-right font-semibold">Unit price</th><th className="p-2 text-right font-semibold">Total price</th>
          </tr>
        </thead>
        <tbody>
          {q.lines.map((l) => (
            <tr key={l.id} className="break-inside-avoid border-b border-border align-top">
              <td className="p-2 font-medium">{l.name}</td><td className="p-2 text-muted-foreground">{l.variation}<span className="block text-xs">{l.portion}</span></td>
              <td className="p-2 text-right tabular-nums">{l.quantity}</td><td className="p-2 text-right tabular-nums">{money(l.unitPrice)}</td><td className="p-2 text-right font-semibold tabular-nums">{money(l.total)}</td>
            </tr>
          ))}
          {r.warmingKits > 0 && (
            <tr className="border-b border-border align-top">
              <td className="p-2 font-medium">{warmingKit.name}</td><td className="p-2 text-muted-foreground">Rack, water pan and fuel<span className="block text-xs">Equipment</span></td>
              <td className="p-2 text-right tabular-nums">{r.warmingKits}</td><td className="p-2 text-right tabular-nums">{money(warmingKit.unitPrice)}</td><td className="p-2 text-right font-semibold tabular-nums">{money(q.equipment)}</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_17rem] print:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="break-inside-avoid space-y-1.5 text-[13px] leading-relaxed">
          <p className={panelTitle}>Order notes</p>
          <p><span className="font-semibold">Warming kits:</span> {r.warmingKits > 0 ? `${r.warmingKits} requested` : "Not requested"}</p>
          <p><span className="font-semibold">Complimentary plates, cutlery, napkins and serving utensils:</span> {r.disposables === "yes" ? "Yes, please" : "No, thank you"}</p>
          {r.service === "delivery" && r.instructions && <p><span className="font-semibold">Delivery instructions:</span> {r.instructions}</p>}
          {r.service === "staffed" && <p><span className="font-semibold">Service requirements:</span> {r.serviceRequirements || "To be discussed with our catering team"}</p>}
          <p className="whitespace-pre-line break-words"><span className="font-semibold">Allergies and special requests:</span> {r.notes || "None"}</p>
          <p className="text-xs text-muted-foreground">{cateringAllergenNotice}</p>
        </div>
        <dl className="break-inside-avoid space-y-1.5 rounded-md bg-cream/70 p-3">
          <Money k="Food subtotal" v={money(q.food)} />
          {q.equipment > 0 && <Money k="Equipment" v={money(q.equipment)} />}
          {q.delivery?.kind === "pickup" && <Money k="Pickup" v="No delivery charge" note />}
          {q.delivery?.kind === "delivery" && (q.delivery.status === "quoted" ? <Money k={`Delivery (${q.delivery.miles} mi)`} v={money(q.delivery.fee)} /> : <Money k="Delivery" v={deliveryText(q.delivery)} note />)}
          {q.delivery?.kind === "staffed" && <Money k="Staffed catering" v="Quoted separately" note />}
          {q.gratuity > 0 && <Money k="Gratuity (18%)" v={money(q.gratuity)} />}
          {q.tax == null ? <Money k="Sales tax" v="To be confirmed" note /> : <Money k="Sales tax" v={money(q.tax)} />}
          <Money k="Estimated total" v={money(q.estimatedTotal)} strong />
          {q.deposit != null && <Money k="Deposit to confirm (50%)" v={money(q.deposit)} />}
        </dl>
      </div>

      <div className="mt-5 break-inside-avoid border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        <p className={panelTitle}>Terms</p>
        <p className="mt-1 font-medium text-foreground">{quotationDisclaimer}</p>
        <ul className="mt-2 list-disc space-y-0.5 pl-4">
          <li>Prices exclude applicable taxes, delivery and gratuity unless shown above.{q.pending.length > 0 && ` Still to be confirmed: ${q.pending.join("; ")}.`}</li>
          <li>An 18% gratuity applies to orders for more than {config.gratuity.aboveGuests} guests.</li>
          <li>A 50% deposit confirms orders over {money(config.deposit.aboveAmount).replace(".00", "")}. The deposit is part of your payment, not an additional charge.</li>
          <li>All meats are halal. No payment has been taken.</li>
        </ul>
        <p className="mt-4 text-center text-sm font-semibold text-primary">Thank you for choosing Zaki! · {company.web}</p>
      </div>
    </article>
  );
}

export function QuotationView() {
  const { request, issued, trap, view, editOrder, finish, setReference, reset } = useCateringQuote();
  const send = useServerFn(sendCateringQuotation);
  const [problem, setProblem] = useState<string[]>([]);
  const submit = useMutation({
    mutationFn: async () => {
      const blockers = quoteBlockers(request, new Date());
      if (blockers.length || !issued || !request.service || !request.disposables) return { ok: false as const, errors: blockers.length ? blockers : ["Please review your order."] };
      return send({ data: { requestId: issued.requestId, reference: issued.reference, trap, request: { ...request, service: request.service, disposables: request.disposables } } });
    },
    onSuccess: (res) => {
      if (!res.ok) { setProblem(res.errors); return; }
      if (res.notified) { setProblem([]); finish(res.reference); return; }
      setReference(res.reference);
      setProblem([`Your quotation ${res.reference} has been saved, but we couldn't reach our catering team just now. Please press the button again; it will not create a second request.`]);
    },
    onError: () => setProblem(["We couldn't send your request. Please check your connection and try again."]),
  });
  const sent = view === "sent";
  return (
    <section aria-label="Your catering quotation" className="bg-background px-4 py-8 md:px-6 md:py-12 print:bg-white print:p-0">
      {sent && (
        <div data-testid="quotation-sent" className="mx-auto mb-8 max-w-2xl rounded-2xl border border-border bg-cream p-6 text-center print:hidden md:p-8">
          <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden />
          <h1 className="mt-3 text-3xl font-bold text-primary">Thank You for Choosing Zaki!</h1>
          <p className="mt-3">Your catering quotation request has been submitted successfully.</p>
          <p className="mt-2 text-muted-foreground">Our catering team will contact you to finalize your event. Your order is not confirmed until our team accepts it.</p>
          <p className="mt-4 text-sm text-muted-foreground">Quotation reference</p>
          <p className="text-xl font-bold tabular-nums text-primary">{issued?.reference}</p>
        </div>
      )}
      {!sent && <h1 className="mx-auto mb-5 max-w-[210mm] text-2xl font-bold text-primary print:hidden md:text-3xl">Your Quotation</h1>}
      <Sheet />
      <div className="mx-auto mt-6 max-w-[210mm] print:hidden">
        {problem.length > 0 && (
          <div role="alert" data-testid="send-problem" className="mb-4 rounded-lg border border-destructive/30 bg-white p-4 text-sm">
            <ul className="space-y-1">{problem.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          {sent
            ? <Button type="button" variant="outline" onClick={reset} className="h-auto min-h-11 px-5 py-2.5">Start a New Order</Button>
            : <Button type="button" variant="outline" disabled={submit.isPending} onClick={editOrder} className="h-auto min-h-11 px-5 py-2.5"><Pencil className="h-4 w-4" aria-hidden />Edit My Order</Button>}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={() => window.print()} className="h-auto min-h-11 px-5 py-2.5"><Printer className="h-4 w-4" aria-hidden />Print / Save PDF</Button>
            {!sent && (
              <Button type="button" disabled={submit.isPending} onClick={() => submit.mutate()} className="h-auto min-h-11 px-6 py-2.5">
                {submit.isPending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Sending…</> : <><Send className="h-4 w-4" aria-hidden />Send Quotation Request</>}
              </Button>
            )}
          </div>
        </div>
        {!sent && <p className="mt-3 text-xs text-muted-foreground">Nothing is sent until you press Send Quotation Request. No payment is taken.</p>}
      </div>
    </section>
  );
}
