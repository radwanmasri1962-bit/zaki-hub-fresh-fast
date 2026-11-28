import heroImage from "@/assets/catering-feast-white.png.asset.json";
import { Button } from "@/components/ui/button";
import { cateringMenuPdf, cateringMenuPdfAvailable, cateringMinimumGuests } from "@/data/catering";

export function CateringHero() {
  return (
    <section aria-label="Zaki Mediterranean catering" className="catering-hero relative bg-food-surface text-primary">
      <div className="catering-hero-copy">
        <span aria-hidden className="mb-4 block h-0.5 w-10 bg-gold" />
        <p className="text-xs font-semibold uppercase leading-relaxed">
          HALAL MEDITERRANEAN CATERING
        </p>
        <h1 className="mt-3 text-4xl font-bold leading-[1.1] xl:text-[32px] 2xl:text-[40px]">
          Fresh. Fast.<br />Always Zaki.
        </h1>
        <p className="mt-4 text-sm leading-relaxed">
          Boxed meals, buffet packages and build-your-own trays. Made fresh and delivered across Columbus.
        </p>
        <p className="mt-3 text-xs leading-relaxed">
          Minimum catering order: {cateringMinimumGuests} guests.
        </p>
        <div className="mt-5 flex flex-col items-start gap-2">
          <Button disabled type="button" className="h-auto min-h-11 w-full whitespace-normal px-3 py-3 text-xs font-semibold disabled:opacity-100">
            BUILD YOUR CATERING ORDER
          </Button>
          {cateringMenuPdfAvailable && <Button asChild variant="outline" className="h-auto min-h-11 w-full whitespace-normal border-primary bg-food-surface px-3 py-3 text-xs font-semibold text-primary">
            <a href={cateringMenuPdf} download="zaki-catering-menu.pdf">DOWNLOAD CATERING MENU</a>
          </Button>}
        </div>
      </div>
      <img
        src={heroImage.url}
        alt="Zaki Mediterranean catering feast with buffet trays, boxed chicken and gyro meals, a gyro wrap, pita and dips."
        width={1920}
        height={640}
        className="block aspect-[3/1] h-auto w-full"
      />
    </section>
  );
}