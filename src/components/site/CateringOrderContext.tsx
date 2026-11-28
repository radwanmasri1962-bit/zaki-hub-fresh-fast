import { createContext, useContext, useState, type ReactNode } from "react";
import {
  initialCateringOrder, normalizeOrder, removeCartLine, setCartQuantity,
  type CartLine, type CartProduct, type CateringCart, type CateringOrder, type CateringStyleId,
} from "@/lib/catering-order";

type Ctx = {
  order: CateringOrder;
  plannerOpen: boolean;
  openPlanner: (style: CateringStyleId) => void;
  update: (patch: Partial<CateringOrder>) => void;
  cart: CateringCart;
  setQuantity: (product: CartProduct, quantity: number, extra?: Pick<CartLine, "proteins" | "dietaryNotes" | "traySize" | "servingSize" | "servingUnit">) => void;
  removeLine: (id: string) => void;
  activeSection: CateringStyleId | null;
  openSection: (style: CateringStyleId) => void;
  backToCategories: () => void;
};

const CateringOrderContext = createContext<Ctx | null>(null);

/** Single shared catering order + cart state; every ordering section reads guests/dietary info and writes lines here. */
export function CateringOrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<CateringOrder>(() => initialCateringOrder("boxed-meals"));
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [cart, setCart] = useState<CateringCart>({});
  const [activeSection, setActiveSection] = useState<CateringStyleId | null>(null);
  const value: Ctx = {
    order,
    plannerOpen,
    openPlanner: (style) => {
      setOrder((prev) => ({ ...prev, style }));
      setPlannerOpen(true);
      setActiveSection((cur) => (cur === style ? cur : null));
    },
    update: (patch) => setOrder((prev) => normalizeOrder({ ...prev, ...patch })),
    cart,
    setQuantity: (product, quantity, extra) => setCart((prev) => setCartQuantity(prev, product, quantity, extra)),
    removeLine: (id) => setCart((prev) => removeCartLine(prev, id)),
    activeSection,
    openSection: (style) => {
      setOrder((prev) => ({ ...prev, style }));
      setActiveSection(style);
    },
    backToCategories: () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("catering-menu-heading")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    },
  };
  return <CateringOrderContext.Provider value={value}>{children}</CateringOrderContext.Provider>;
}

export function useCateringOrder() {
  const ctx = useContext(CateringOrderContext);
  if (!ctx) throw new Error("useCateringOrder must be used inside CateringOrderProvider");
  return ctx;
}
