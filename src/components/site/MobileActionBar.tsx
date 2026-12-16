import { Link } from "@tanstack/react-router";
import { ShoppingBag, MapPin, CalendarDays } from "lucide-react";
import { cateringVisible } from "@/lib/launch-flags";

export function MobileActionBar() {
  const showCatering = cateringVisible();
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/98 backdrop-blur md:hidden print:hidden">
      <div className={showCatering ? "grid grid-cols-3" : "grid grid-cols-2"}>
        <Link
          to="/order"
          className="flex flex-col items-center gap-1 bg-primary py-3 text-[0.7rem] font-semibold uppercase tracking-wide text-primary-foreground"
        >
          <ShoppingBag className="h-5 w-5" />
          Order
        </Link>
        <Link
          to="/find-our-trucks"
          className="flex flex-col items-center gap-1 py-3 text-[0.7rem] font-semibold uppercase tracking-wide text-foreground"
        >
          <MapPin className="h-5 w-5 text-primary" />
          Find a Truck
        </Link>
        {showCatering ? <Link
          to="/catering"
          className="flex flex-col items-center gap-1 py-3 text-[0.7rem] font-semibold uppercase tracking-wide text-foreground"
        >
          <CalendarDays className="h-5 w-5 text-primary" />
          Catering
        </Link> : null}
      </div>
    </div>
  );
}
