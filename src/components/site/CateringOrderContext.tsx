import { createContext, useContext, useState, type ReactNode } from "react";
import { initialCateringOrder, normalizeOrder, type CateringOrder, type CateringStyleId } from "@/lib/catering-order";

type Ctx = {
  order: CateringOrder;
  plannerOpen: boolean;
  openPlanner: (style: CateringStyleId) => void;
  update: (patch: Partial<CateringOrder>) => void;
};

const CateringOrderContext = createContext<Ctx | null>(null);

/** Single shared catering order state; later ordering sections must read guests/dietary info from here. */
export function CateringOrderProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<CateringOrder>(() => initialCateringOrder("boxed-meals"));
  const [plannerOpen, setPlannerOpen] = useState(false);
  const value: Ctx = {
    order,
    plannerOpen,
    openPlanner: (style) => {
      setOrder((prev) => ({ ...prev, style }));
      setPlannerOpen(true);
    },
    update: (patch) => setOrder((prev) => normalizeOrder({ ...prev, ...patch })),
  };
  return <CateringOrderContext.Provider value={value}>{children}</CateringOrderContext.Provider>;
}

export function useCateringOrder() {
  const ctx = useContext(CateringOrderContext);
  if (!ctx) throw new Error("useCateringOrder must be used inside CateringOrderProvider");
  return ctx;
}
