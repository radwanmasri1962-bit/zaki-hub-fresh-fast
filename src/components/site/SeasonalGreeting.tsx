import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HolidayStamp } from "@/components/site/HolidayStamp";
import { holidayStamps, seasonalGreeting as content } from "@/data/seasonal";
import { cateringVisible } from "@/lib/launch-flags";

type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point];

const round = (n: number) => Math.round(n * 10) / 10;

/** Point on a quadratic curve, so lights sit exactly on their garland. */
function along([a, c, b]: Curve, t: number): Point {
  const u = 1 - t;
  return [round(u * u * a[0] + 2 * u * t * c[0] + t * t * b[0]), round(u * u * a[1] + 2 * u * t * c[1] + t * t * b[1])];
}

function starPath(cx: number, cy: number, outer: number, inner: number) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${round(cx + r * Math.cos(angle))} ${round(cy + r * Math.sin(angle))}`;
  });
  return `M${points.join("L")}Z`;
}

const sparklePath = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

const tiers = [
  "M160 172L264 322Q160 348 56 322Z",
  "M160 112L238 232Q160 254 82 232Z",
  "M160 60L212 150Q160 168 108 150Z",
];
const garlands: readonly { curve: Curve; lights: number }[] = [
  { curve: [[127, 118], [160, 138], [199, 127]], lights: 4 },
  { curve: [[105, 196], [160, 224], [224, 210]], lights: 6 },
  { curve: [[80, 284], [160, 318], [248, 300]], lights: 8 },
];
const sparkles: readonly (readonly [number, number, number])[] = [
  [42, 96, 7], [284, 122, 6], [62, 212, 5], [278, 238, 8], [30, 304, 6], [296, 334, 5], [98, 44, 4], [234, 62, 5],
];

function HolidayTree() {
  let lightIndex = 0;
  return (
    <svg viewBox="0 0 320 400" role="img" aria-label="Christmas tree with softly glowing lights and a gold star" className="mx-auto h-auto w-full max-w-[210px] md:max-w-[300px]">
      <defs>
        <linearGradient id="holiday-tree-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent)" }} />
          <stop offset="1" style={{ stopColor: "var(--primary)" }} />
        </linearGradient>
        <radialGradient id="holiday-star-halo">
          <stop offset="0" style={{ stopColor: "var(--gold)", stopOpacity: 0.7 }} />
          <stop offset="1" style={{ stopColor: "var(--gold)", stopOpacity: 0 }} />
        </radialGradient>
        <clipPath id="holiday-tree-shade"><rect x="160" y="0" width="160" height="400" /></clipPath>
      </defs>
      <ellipse cx="160" cy="372" rx="92" ry="7" fill="var(--champagne)" opacity="0.35" />
      <rect x="149" y="330" width="22" height="40" rx="3" fill="var(--deep)" />
      {tiers.map((d) => (
        <g key={d}>
          <path d={d} fill="url(#holiday-tree-fill)" />
          <path d={d} fill="var(--primary)" opacity="0.35" clipPath="url(#holiday-tree-shade)" />
        </g>
      ))}
      {garlands.map(({ curve: [a, c, b] }) => (
        <path key={a.join()} d={`M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke="var(--champagne)" strokeWidth="1.25" strokeLinecap="round" opacity="0.85" />
      ))}
      {garlands.flatMap(({ curve, lights }) =>
        Array.from({ length: lights }, (_, i) => {
          const [x, y] = along(curve, (i + 0.5) / lights);
          const n = lightIndex++;
          return <circle key={`${x}-${y}`} className="holiday-light" cx={x} cy={y} r="3.4" fill={n % 2 === 0 ? "var(--holiday-glow)" : "var(--gold)"} style={{ animationDelay: `${((n * 7) % 10) * -0.37}s` }} />;
        }),
      )}
      <circle className="holiday-star-glow" cx="160" cy="42" r="34" fill="url(#holiday-star-halo)" />
      <path d={starPath(160, 42, 19, 8)} fill="var(--gold)" stroke="var(--champagne)" strokeWidth="1" strokeLinejoin="round" />
      {sparkles.map(([x, y, r], i) => (
        <path key={`${x}-${y}`} className="holiday-sparkle" d={sparklePath(x, y, r)} fill="var(--gold)" style={{ animationDelay: `${i * -0.6}s` }} />
      ))}
    </svg>
  );
}

/** Reusable seasonal greeting: wording and the on/off switch live in src/data/seasonal.ts. */
export function SeasonalGreeting() {
  if (!content.enabled) return null;
  const { announcement } = content;
  return (
    <section className="bg-food-surface px-4 py-14 md:px-6 md:py-20" aria-labelledby="seasonal-heading">
      <div className="mx-auto max-w-5xl">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14">
          <HolidayTree />
          <div className="text-center md:text-left">
            <h2 id="seasonal-heading" className="font-script text-5xl font-normal leading-tight text-primary sm:text-6xl md:text-7xl">{content.heading}</h2>
            <p className="mt-3 text-lg font-semibold text-champagne-ink md:text-xl">{content.tagline}</p>
            <p className="mx-auto mt-4 max-w-md leading-relaxed text-foreground/85 md:mx-0">{content.message}</p>
            {cateringVisible() ? (
              <Button asChild className="mt-7 h-auto rounded-xl px-6 py-3.5 font-semibold uppercase">
                <Link to={content.cta.to}>{content.cta.label} <ArrowRight /></Link>
              </Button>
            ) : null}
            <p className="mt-6 font-script text-3xl text-champagne-ink md:text-4xl">{content.signOff}</p>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-3xl text-center md:mt-14">
          <div className="mx-auto flex max-w-xl items-center gap-4 text-champagne" aria-hidden="true">
            <span className="h-px flex-1 bg-champagne" />
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5"><path d={starPath(12, 12, 11, 4.6)} fill="currentColor" /></svg>
            <span className="h-px flex-1 bg-champagne" />
          </div>
          <h3 className="mt-6 text-lg font-semibold text-primary">{announcement.heading}</h3>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:flex-nowrap">
            {holidayStamps.map((stamp, i) => (
              <HolidayStamp key={stamp.id} stamp={stamp} className={`h-auto w-28 shrink-0 sm:w-32 ${i === 0 ? "" : "sm:order-last"}`} />
            ))}
            <div className="order-first w-full sm:order-none sm:w-auto">
              <p className="text-sm text-muted-foreground">{announcement.intro}</p>
              <ul className="mt-3 space-y-1 font-medium text-foreground">
                {announcement.days.map((row) => <li key={row[0]}>{row.join(" · ")}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
