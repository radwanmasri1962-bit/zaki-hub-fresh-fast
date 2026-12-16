import heroImage from "@/assets/catering-mezze-feast-spread.jpg.asset.json";

export function CateringHero() {
  return (
    <section aria-label="Zaki Mediterranean catering" className="catering-hero">
      <img
        src={heroImage.url}
        alt="Mediterranean catering spread of hummus, spicy feta, tzatziki, stuffed grape leaves, falafel, rice, grilled chicken, gyro, salads and pita."
        width={1842}
        height={854}
        fetchPriority="high"
        className="catering-hero-image"
      />
      <div aria-hidden className="catering-hero-scrim" />
      <div className="catering-hero-copy">
        <h1 className="catering-hero-title">Bring Zaki to Your Table.</h1>
      </div>
    </section>
  );
}
