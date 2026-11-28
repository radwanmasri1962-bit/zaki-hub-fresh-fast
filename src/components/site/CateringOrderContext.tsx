import { createContext, useContext, useState, type ReactNode } from "react";
import {
  initialCateringOrder, normalizeOrder, removeCartLine, setCartQuantity,
  type CartLine, type CartProduct, type CateringCart, type CateringOrder, type CateringStyleId,
} from "@/lib/catering-order";
import type { CateringStageId } from "@/lib/catering-checkout";

type Ctx = {
  order: CateringOrder;
  update: (patch: Partial<CateringOrder>) => void;
  cart: CateringCart;
  setQuantity: (product: CartProduct, quantity: number, extra?: Pick<CartLine, "proteins" | "dietaryNotes" | "traySize" | "servingSize" | "servingUnit">) => void;
  removeLine: (id: string) => void;
  /** Food category currently shown in the Food stage. */
  activeSection: CateringStyleId;
  stage: CateringStageId;
  goToStage: (stage: CateringStageId) => void;
  /** Open the Food stage on one category (category cards, summary edits). */
  openSection: (style: CateringStyleId) => void;
};

const CateringOrderContext = createContext<Ctx | null>(null);

function scrollToJourney() {
  requestAnimationFrame(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("catering-order")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
}

/** Single shared catering order, cart and stage state; every stage reads and writes here so moving between stages never loses selections. */
export function CateringOrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<CateringOrder>(() => initialCateringOrder("boxed-meals"));
  const [cart, setCart] = useState<CateringCart>({});
  const [activeSection, setActiveSection] = useState<CateringStyleId>("boxed-meals");
  const [stage, setStage] = useState<CateringStageId>("event");
  const value: Ctx = {
    order,
    update: (patch) => setOrder((prev) => normalizeOrder({ ...prev, ...patch })),
    cart,
    setQuantity: (product, quantity, extra) => setCart((prev) => setCartQuantity(prev, product, quantity, extra)),
    removeLine: (id) => setCart((prev) => removeCartLine(prev, id)),
    activeSection,
    stage,
    goToStage: (s) => { setStage(s); scrollToJourney(); },
    openSection: (style) => {
      setOrder((prev) => ({ ...prev, style }));
      setActiveSection(style);
      setStage("food");
      scrollToJourney();
    },
  };
  return <CateringOrderContext.Provider value={value}>{children}</CateringOrderContext.Provider>;
}

export function useCateringOrder() {
  const ctx = useContext(CateringOrderContext);
  if (!ctx) throw new Error("useCateringOrder must be used inside CateringOrderProvider");
  return ctx;
}
