import { useId } from "react";
import type { HolidayStamp as Stamp } from "@/data/seasonal";

const star = "M60 47.5L63.4 55.3L71.9 56.1L65.5 61.8L67.3 70.1L60 65.8L52.7 70.1L54.5 61.8L48.1 56.1L56.6 55.3Z";
const tree = "M60 44L66.5 53.5H63.5L69 61.5H65.5L71.5 70H61.8V75H58.2V70H48.5L54.5 61.5H51L56.5 53.5H53.5Z";

/** Static rubber-stamp badge. `backed` adds a cream disc so it stays readable over a photograph. */
export function HolidayStamp({ stamp, backed = false, className }: { stamp: Stamp; backed?: boolean; className?: string }) {
  const id = useId();
  const top = `${id}-top`, bottom = `${id}-bottom`, worn = `${id}-worn`;
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={`${stamp.title}, ${stamp.dates}`} className={className} style={{ transform: `rotate(${stamp.tilt}deg)` }}>
      <defs>
        <path id={top} d="M22.5 60A37.5 37.5 0 0 1 97.5 60" />
        <path id={bottom} d="M14 60A46 46 0 0 0 106 60" />
        <filter id={worn} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={stamp.tilt < 0 ? 4 : 11} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.3" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      {backed ? <circle cx="60" cy="60" r="59" fill="var(--cream)" opacity="0.94" /> : null}
      <g filter={`url(#${worn})`} fill="var(--holiday-red)" fontFamily="var(--font-sans)">
        <circle cx="60" cy="60" r="56" fill="none" stroke="var(--holiday-red)" strokeWidth="3" />
        <circle cx="60" cy="60" r="51" fill="none" stroke="var(--holiday-red)" strokeWidth="1" />
        <circle cx="60" cy="60" r="22" fill="none" stroke="var(--holiday-red)" strokeWidth="1" />
        <text fontSize="10.5" fontWeight="700" letterSpacing="0.7" textAnchor="middle"><textPath href={`#${top}`} startOffset="50%">{stamp.title}</textPath></text>
        <text fontSize="8.8" fontWeight="600" textAnchor="middle"><textPath href={`#${bottom}`} startOffset="50%">{stamp.dates}</textPath></text>
        <circle cx="29" cy="60" r="1.6" /><circle cx="91" cy="60" r="1.6" />
        <path d={stamp.icon === "tree" ? tree : star} />
      </g>
    </svg>
  );
}
