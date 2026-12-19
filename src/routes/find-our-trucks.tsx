import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Clock, Navigation, CalendarDays, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import truckHero from "@/assets/riverside-zaki-mediterranean-food-festival.png.asset.json";
import { contact, mapsUrl } from "@/data/locations";
import { formatMonth, formatStopDay, upcomingByMonth, type TruckSchedule, type TruckStop } from "@/lib/truck-schedule";
import { getTruckSchedule } from "@/lib/truck-schedule.functions";
import { InquiryForm } from "@/components/site/InquiryForm";

export const Route = createFileRoute("/find-our-trucks")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Find Our Trucks | Zaki Food Trucks in Columbus, OH" },
      {
        name: "description",
        content:
          "Where's Zaki today? See today's Zaki food truck stops, hours and upcoming schedule across Columbus, get directions, or book a Zaki food truck for your event.",
      },
      { property: "og:title", content: "Where's Zaki Today? | Columbus Food Truck Locations" },
      {
        property: "og:description",
        content: "Three Zaki trucks across Columbus. Today's stops, hours and directions.",
      },
    ],
  }),
  // No trustworthy stored schedule becomes ok: false, so the page shows its unavailability notice instead of an empty schedule.
  loader: (): Promise<TruckSchedule> => getTruckSchedule().catch((): TruckSchedule => ({ ok: false })),
  component: TrucksPage,
});

const primaryBtn = "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold uppercase tracking-wide text-primary-foreground hover:bg-deep";
const navBtn = "inline-flex h-11 w-11 items-center justify-center rounded-full border border-input bg-card hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card";

function StopCard({ stop, showDate = false }: { stop: TruckStop; showDate?: boolean }) {
  return (
    <article className="flex w-full flex-col rounded-2xl bg-card p-6 shadow-card">
      {showDate ? (
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
          {formatStopDay(stop.date)}
        </p>
      ) : null}
      <h3 className="text-xl font-semibold leading-snug">{stop.name}</h3>
      {stop.address ? (
        <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          {stop.address}
        </p>
      ) : null}
      {stop.hours ? (
        <p className="mt-2 flex gap-2 text-sm font-medium">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          {stop.hours}
        </p>
      ) : null}
      <div className="mt-auto pt-6">
      <a
        href={mapsUrl(stop.address ? `${stop.name}, ${stop.address}` : stop.name)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Get directions to ${stop.name}`}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-input bg-card px-5 py-3.5 text-sm font-semibold uppercase tracking-wide hover:bg-accent"
      >
        <Navigation className="h-4 w-4" aria-hidden /> Get Directions
      </a>
      </div>
    </article>
  );
}

function TrucksPage() {
  const schedule = Route.useLoaderData();
  const todayStops = schedule.ok ? schedule.stops.filter((s) => s.date === schedule.today) : [];
  const months = schedule.ok ? upcomingByMonth(schedule.stops, schedule.today) : [];
  const [monthIndex, setMonthIndex] = useState(0);
  const index = Math.min(Math.max(monthIndex, 0), Math.max(months.length - 1, 0));
  const current = months[index];
  return (
    <>
      <section className="relative border-b border-border bg-cream">
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 md:hidden">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Find Zaki</span>
          <h1 className="mt-2 text-4xl font-bold text-deep">Where's Zaki Today?</h1>
          <p className="mt-3 text-muted-foreground">
            Find Zaki around Columbus and explore our upcoming food-truck stops.
          </p>
        </div>
        <div className="relative overflow-hidden">
          <img
            src={truckHero.url}
            alt="Zaki food truck serving guests at a riverside festival with the Columbus skyline behind"
            loading="eager"
            className="h-[240px] w-full object-cover object-[70%_center] sm:h-[320px] md:h-[440px] md:object-center lg:h-[520px]"
          />
          <div className="absolute inset-y-0 left-0 hidden w-[50%] bg-gradient-to-r from-foreground/75 via-foreground/40 to-transparent md:block" />
          <div className="absolute inset-y-0 left-0 hidden w-full items-center md:flex">
            <div className="mx-auto w-full max-w-6xl px-6">
              <div className="max-w-[22rem]">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Find Zaki</span>
                <h1 className="mt-3 text-4xl font-bold text-background lg:text-5xl">Where's Zaki Today?</h1>
                <p className="mt-4 text-lg text-background/90">
                  Find Zaki around Columbus and explore our upcoming food-truck stops.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16" aria-labelledby="today-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="today-heading" className="text-2xl font-bold md:text-3xl">Today</h2>
          {schedule.ok ? <p className="text-sm text-muted-foreground">{formatStopDay(schedule.today)}</p> : null}
        </div>

        {schedule.ok && schedule.stale ? (
          <p data-testid="schedule-stale" role="status" className="mt-4 rounded-xl border border-gold/50 bg-cream px-4 py-3 text-sm text-foreground">
            We couldn't refresh our live schedule just now. You're seeing the schedule as last updated on {schedule.updatedLabel}.
          </p>
        ) : null}

        {!schedule.ok ? (
          <div data-testid="schedule-unavailable" className="mt-6 rounded-2xl border border-border/70 bg-card p-6 shadow-card md:p-8">
            <h3 className="text-xl font-bold text-deep">Our Live Schedule Is Temporarily Unavailable</h3>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              We couldn't load today's truck stops right now. Please try again in a few minutes, or see our current schedule on StreetFoodFinder.
            </p>
            <a href={contact.streetFoodFinder} target="_blank" rel="noreferrer" className={`mt-5 ${primaryBtn}`}>
              <ExternalLink className="h-4 w-4" aria-hidden /> View Schedule on StreetFoodFinder
            </a>
          </div>
        ) : todayStops.length ? (
          <div data-testid="today-stops" className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {todayStops.map((stop) => <StopCard key={stop.id} stop={stop} />)}
          </div>
        ) : (
          <div data-testid="no-stops-today" className="mt-6 rounded-2xl bg-card p-6 shadow-card md:p-8">
            <h3 className="text-xl font-bold text-deep md:text-2xl">Our Trucks Are Taking a Break Today!</h3>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              We're getting ready for our next stop. Explore our upcoming schedule or visit us at Budd Dairy Food Hall or Worthington.
            </p>
            <Link to="/locations" className={`mt-5 ${primaryBtn}`}>View Restaurant Locations</Link>
          </div>
        )}
      </section>

      {schedule.ok ? (
        <section className="bg-secondary section-pad" aria-labelledby="upcoming-heading">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <h2 id="upcoming-heading" className="text-2xl font-bold text-deep md:text-4xl">Catch Zaki Around Columbus</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground md:text-lg">
              Find out where we're heading next and come enjoy your favorite Mediterranean flavors.
            </p>

            {current ? (
              <>
                <div className="mt-8 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => setMonthIndex(index - 1)} disabled={index === 0} aria-label="Previous month" className={navBtn}>
                    <ChevronLeft className="h-5 w-5" aria-hidden />
                  </button>
                  <h3 data-testid="schedule-month" aria-live="polite" className="text-lg font-bold md:text-xl">{formatMonth(current.month)}</h3>
                  <button type="button" onClick={() => setMonthIndex(index + 1)} disabled={index === months.length - 1} aria-label="Next month" className={navBtn}>
                    <ChevronRight className="h-5 w-5" aria-hidden />
                  </button>
                </div>
                <ul data-testid="upcoming-stops" className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {current.stops.map((stop) => <li key={stop.id} className="flex"><StopCard stop={stop} showDate /></li>)}
                </ul>
              </>
            ) : (
              <p data-testid="no-upcoming-stops" className="mt-8 rounded-2xl bg-card p-6 text-muted-foreground shadow-card">
                No upcoming public stops are listed yet. Please check back soon.
              </p>
            )}

            <p data-testid="schedule-updated" className="mt-6 text-xs text-muted-foreground">
              Schedule from{" "}
              <a href={contact.streetFoodFinder} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2 hover:text-primary">StreetFoodFinder</a>.
              {" "}Last updated {schedule.updatedLabel} (Columbus time).
            </p>
          </div>
        </section>
      ) : null}

      <section id="book-a-truck" className="scroll-mt-24 bg-background section-pad">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <h2 className="text-3xl font-bold md:text-4xl">Book a Zaki Food Truck</h2>
          <p className="mt-2 mb-6 text-muted-foreground">
            Bring the full Zaki food-truck experience directly to your festival, wedding or community event.
          </p>
          <InquiryForm serviceType="food-truck" submitLabel="Request a Food Truck" />
        </div>
      </section>
    </>

  );
}
