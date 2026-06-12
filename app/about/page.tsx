import { ImagePlaceholder } from "@/components/image-placeholder";

export default function AboutPage() {
  return (
    <main>
      <section className="page-hero section">
        <div>
          <p className="eyebrow">About</p>
          <h1>A Rewari salon brand built around calm service, specialist care, and polished results.</h1>
          <p className="lead">Luxe Studio brings consultation-led hair, skin, grooming, and bridal services into a premium local salon experience for Rewari customers.</p>
        </div>
        <ImagePlaceholder label="Team image" className="page-hero-image" />
      </section>

      <section id="team" className="section card-grid-section">
        <div className="section-heading"><p className="eyebrow">Team</p><h2>Specialists customers can trust.</h2></div>
        <div className="profile-grid">
          <article><ImagePlaceholder label="Rahul" className="profile-image" /><h3>Rahul</h3><p>Senior hair stylist for cuts, grooming, and color.</p></article>
          <article><ImagePlaceholder label="Priya" className="profile-image" /><h3>Priya</h3><p>Skin and spa specialist for consultation-led treatments.</p></article>
          <article><ImagePlaceholder label="Neha" className="profile-image" /><h3>Neha</h3><p>Makeup artist for events, bridal planning, and skin prep.</p></article>
        </div>
      </section>

      <section id="standards" className="section feature-row">
        <div>
          <p className="eyebrow">Standards</p>
          <h2>Every touchpoint should feel handled.</h2>
          <p className="section-intro">Every visit should begin with clear service direction, transparent pricing, specialist ownership, and an appointment experience that feels composed.</p>
        </div>
        <div className="price-list">
          <span><strong>Consultation</strong> Clear guidance before service selection</span>
          <span><strong>Scheduling</strong> Staff-aware appointment slots</span>
          <span><strong>Service care</strong> Specialist-led treatment and finishing</span>
        </div>
      </section>

      <section id="gallery" className="section transformation-section">
        <div className="section-heading wide">
          <p className="eyebrow">Gallery</p>
          <h2>Salon interiors, styling stations, and transformation moments.</h2>
        </div>
        <div className="showcase-grid">
          <ImagePlaceholder label="Rewari salon interior" className="showcase-large" />
          <ImagePlaceholder label="Hair styling station" className="showcase-tile" />
          <ImagePlaceholder label="Skin and spa room" className="showcase-tile" />
          <ImagePlaceholder label="Bridal consultation area" className="showcase-wide" />
        </div>
      </section>
    </main>
  );
}
