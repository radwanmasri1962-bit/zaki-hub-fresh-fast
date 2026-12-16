import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CateringStyleId } from "@/data/catering";
import { emptyQuoteRequest, newQuotationReference, setLineQuantity, type QuoteRequest } from "@/lib/catering-quote";

export type VerifiedDistance = { miles: number; verifiedAddress: string };
type View = "build" | "quote" | "sent";
type Issued = { reference: string; requestId: string; createdAt: string };

type Ctx = {
  request: QuoteRequest;
  update: (patch: Partial<QuoteRequest>) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  /** Set only by a verified driving-route lookup; cleared whenever the address changes. */
  distance: VerifiedDistance | null;
  setDistance: (d: VerifiedDistance | null) => void;
  tab: CateringStyleId;
  /** The ordering interface stays hidden until a category card is pressed. */
  opened: boolean;
  openTab: (tab: CateringStyleId, scroll?: boolean) => void;
  view: View;
  issued: Issued | null;
  trap: string;
  setTrap: (v: string) => void;
  viewQuotation: () => void;
  editOrder: () => void;
  setReference: (reference: string) => void;
  finish: (reference: string) => void;
  reset: () => void;
};

const CateringQuoteContext = createContext<Ctx | null>(null);

/** One shared quotation state for the builder, the quotation and the confirmation, so moving between them never loses anything. */
export function CateringQuoteProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<QuoteRequest>(emptyQuoteRequest);
  const [distance, setDistance] = useState<VerifiedDistance | null>(null);
  const [tab, setTab] = useState<CateringStyleId>("boxed-meals");
  const [opened, setOpened] = useState(false);
  const [view, setView] = useState<View>("build");
  const [issued, setIssued] = useState<Issued | null>(null);
  const [trap, setTrap] = useState("");
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  const value: Ctx = {
    request, distance, setDistance, tab, opened, view, issued, trap, setTrap,
    update: (patch) => setRequest((prev) => ({ ...prev, ...patch })),
    setQuantity: (id, quantity) => setRequest((prev) => ({ ...prev, cart: setLineQuantity(prev.cart, id, quantity) })),
    openTab: (next, scroll) => {
      setTab(next);
      setOpened(true);
      // Two frames: the builder may only just have been rendered by this press.
      if (scroll) requestAnimationFrame(() => requestAnimationFrame(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById("catering-order")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }));
    },
    viewQuotation: () => {
      const now = new Date();
      setIssued((prev) => prev ?? { reference: newQuotationReference(now), requestId: crypto.randomUUID(), createdAt: now.toISOString() });
      setView("quote");
    },
    editOrder: () => setView("build"),
    setReference: (reference) => setIssued((prev) => (prev ? { ...prev, reference } : prev)),
    finish: (reference) => { setIssued((prev) => (prev ? { ...prev, reference } : prev)); setView("sent"); },
    reset: () => { setRequest(emptyQuoteRequest()); setDistance(null); setIssued(null); setTrap(""); setTab("boxed-meals"); setOpened(false); setView("build"); },
  };
  return <CateringQuoteContext.Provider value={value}>{children}</CateringQuoteContext.Provider>;
}

export function useCateringQuote() {
  const ctx = useContext(CateringQuoteContext);
  if (!ctx) throw new Error("useCateringQuote must be used inside CateringQuoteProvider");
  return ctx;
}
