type Occasion = "office" | "celebration" | "graduation" | "wedding";

function OliveSprig({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <g transform={mirrored ? "translate(140 0) scale(-1 1)" : undefined}>
      <path d="M22 86 Q12 63 28 39" fill="none" className="stroke-deep" />
      <g className="fill-primary">
        <path d="M20 77 Q2 73 9 61 Q20 61 20 77Z" />
        <path d="M18 65 Q27 48 34 56 Q33 67 18 65Z" />
        <path d="M21 54 Q10 45 17 38 Q25 43 21 54Z" />
        <path d="M26 43 Q28 29 37 32 Q36 41 26 43Z" />
      </g>
      <ellipse cx="15" cy="83" rx="3" ry="4" className="fill-gold" />
    </g>
  );
}

/** Original editorial artwork; colors inherit the established Zaki tokens. */
export function CateringOccasionArt({ occasion }: { occasion: Occasion }) {
  return (
    <svg viewBox="0 0 140 104" className="h-28 w-36 shrink-0" aria-hidden="true" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 94 H125" className="stroke-gold" />
      {occasion === "office" && (
        <>
          <path d="M47 33 V24 Q47 20 51 20 H70 Q74 20 74 24 V33" className="stroke-deep" fill="none" />
          <rect x="25" y="32" width="72" height="49" rx="5" className="fill-primary stroke-primary" />
          <path d="M25 48 Q60 64 97 48" className="stroke-cream" fill="none" />
          <rect x="55" y="49" width="10" height="12" rx="1" className="fill-gold" stroke="none" />
          <path d="M66 66 L111 60 L121 82 L76 89Z" className="fill-cream stroke-deep" />
          <path d="M72 69 L91 66 L96 80 L79 83Z" className="fill-gold" stroke="none" />
          <path d="M97 65 L108 64 L114 79 L101 80Z" className="fill-primary" stroke="none" />
          <path d="M79 72 L88 70 M81 77 L90 75" className="stroke-deep" />
          <path d="M105 34 Q116 28 121 35 Q113 42 105 34Z" className="fill-primary" stroke="none" />
          <path d="M108 26 L115 20" className="stroke-gold" />
        </>
      )}
      {occasion === "celebration" && (
        <>
          <path d="M23 28 Q70 8 117 28" className="stroke-deep" fill="none" />
          <path d="M30 25 L35 38 L43 21 M59 18 L66 31 L73 17 M91 20 L96 34 L104 24" className="fill-gold stroke-gold" />
          <rect x="36" y="59" width="68" height="29" rx="3" className="fill-primary stroke-primary" />
          <rect x="46" y="43" width="48" height="20" rx="3" className="fill-cream stroke-deep" />
          <path d="M46 50 Q52 61 58 50 Q64 61 70 50 Q76 61 82 50 Q88 61 94 50" className="stroke-gold" fill="none" />
          <path d="M60 43 V36 M80 43 V36" className="stroke-deep" />
          <path d="M60 34 Q54 28 60 23 Q66 28 60 34Z M80 34 Q74 28 80 23 Q86 28 80 34Z" className="fill-gold" stroke="none" />
          <path d="M33 89 H107 M44 70 H96 M44 79 H96" className="stroke-gold" />
          <path d="M17 49 L21 44 M118 52 L123 57 M17 70 L21 72" className="stroke-primary" />
        </>
      )}
      {occasion === "graduation" && (
        <>
          <OliveSprig /><OliveSprig mirrored />
          <path d="M46 43 V60 Q70 77 94 60 V43" className="fill-primary stroke-primary" />
          <path d="M32 37 L70 20 L108 37 L70 54Z" className="fill-primary stroke-deep" />
          <path d="M70 36 L108 42 V65" className="stroke-gold" fill="none" />
          <path d="M104 65 L102 75 H114 L112 65Z" className="fill-gold" stroke="none" />
          <g transform="rotate(-12 70 80)">
            <rect x="42" y="71" width="57" height="17" rx="8" className="fill-cream stroke-deep" />
            <ellipse cx="95" cy="79.5" rx="4" ry="8" className="fill-cream stroke-deep" />
            <path d="M66 71 V88 H75 V71Z" className="fill-gold" stroke="none" />
            <path d="M68 87 L64 95 L71 92 L76 97 L74 87" className="fill-gold" stroke="none" />
          </g>
        </>
      )}
      {occasion === "wedding" && (
        <>
          <OliveSprig /><OliveSprig mirrored />
          <circle cx="58" cy="64" r="22" className="fill-cream stroke-gold" strokeWidth="5" />
          <circle cx="85" cy="64" r="22" className="fill-none stroke-gold" strokeWidth="5" />
          <path d="M76 42 L85 29 L94 42 L85 50Z" className="fill-cream stroke-deep" />
          <path d="M76 42 H94 M85 29 V50" className="stroke-gold" />
          <path d="M60 26 Q48 18 44 27 Q42 35 60 42 Q78 35 76 27 Q72 18 60 26Z" className="fill-primary" stroke="none" />
          <path d="M35 17 L38 13 M104 20 L108 16" className="stroke-gold" />
        </>
      )}
    </svg>
  );
}