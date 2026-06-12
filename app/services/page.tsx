import { ImagePlaceholder } from "@/components/image-placeholder";

export default function ServicesPage() {
  return (
    <main>
      <section className="page-hero section">
        <div>
          <p className="eyebrow">Services</p>
          <h1>Premium salon care arranged by timing, expertise, and occasion.</h1>
          <p className="lead">Explore Luxe Studio's focused service categories for hair, skin, grooming, and bridal visits in Rewari.</p>
        </div>
        <ImagePlaceholder label="Service visual" className="page-hero-image" />
      </section>

      <section id="hair" className="section feature-row">
        <div>
          <p className="eyebrow">Hair studio</p>
          <h2>Cut, color, care, and finish.</h2>
          <p className="section-intro">Haircut, beard styling, hair spa, color consultation, and finish-led styling with senior staff availability.</p>
        </div>
        <div className="price-list">
          <span><strong>Haircut</strong> Rs 799 - 45 min</span>
          <span><strong>Beard Styling</strong> Rs 399 - 30 min</span>
          <span><strong>Hair Spa</strong> Rs 1,499 - 90 min</span>
          <span><strong>Hair Color</strong> Rs 2,499 - 120 min</span>
        </div>
      </section>

      <section id="skin" className="section feature-row alt">
        <ImagePlaceholder label="Skin room" className="page-card-image" />
        <div>
          <p className="eyebrow">Skin and spa</p>
          <h2>Consultation-led treatments for repeat visits.</h2>
          <p className="section-intro">Treatment direction begins with skin or hair condition, comfort goals, event timing, and repeat-care needs.</p>
        </div>
      </section>

      <section id="bridal" className="section feature-row">
        <div>
          <p className="eyebrow">Bridal desk</p>
          <h2>High-value services need a calmer booking flow.</h2>
          <p className="section-intro">Bridal consultation covers event date, outfit direction, skin prep, hair planning, trial expectations, and final-day coordination.</p>
        </div>
        <ImagePlaceholder label="Bridal preview" className="page-card-image" />
      </section>
    </main>
  );
}
