import { Briefcase, Cake, GraduationCap } from "lucide-react";

type Occasion = "office" | "celebration" | "graduation" | "wedding";

function IntertwinedHearts(props: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={props.strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={props.className} aria-hidden>
      <path d="M9 18.5 3.6 13.2A3.6 3.6 0 0 1 8.7 8.1l.3.3.3-.3a3.6 3.6 0 0 1 5.1 0" />
      <path d="M15 20.5 9.6 15.2a3.6 3.6 0 0 1 5.1-5.1l.3.3.3-.3a3.6 3.6 0 0 1 5.1 5.1Z" />
    </svg>
  );
}

const icons = { office: Briefcase, celebration: Cake, graduation: GraduationCap, wedding: IntertwinedHearts };

/** Minimal deep-green line icon on a pale green circle; one color, one stroke weight. */
export function CateringOccasionArt({ occasion, size = "md" }: { occasion: Occasion; size?: "sm" | "md" }) {
  const Icon = icons[occasion];
  if (size === "sm") return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/[0.07]" aria-hidden>
      <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
    </span>
  );
  return (
    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary/[0.07] md:h-[72px] md:w-[72px]" aria-hidden>
      <Icon className="h-8 w-8 text-primary md:h-9 md:w-9" strokeWidth={1.5} />
    </span>
  );
}
