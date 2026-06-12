import { ImagePlaceholder } from "@/components/image-placeholder";
import { salon } from "@/lib/salon-data";

export default function ContactPage() {
  return (
    <main>
      <section className="page-hero section contact-hero">
        <div>
          <p className="eyebrow">Contact Luxe Studio</p>
          <h1>Plan a polished salon visit in Rewari, Haryana.</h1>
          <p className="lead">
            Reach the Rewari flagship for appointments, bridal consultations, service guidance, and visit planning. The salon team keeps pricing, timing, and preparation clear before you arrive.
          </p>
        </div>
        <ImagePlaceholder label="Reception and front desk" className="page-hero-image" />
      </section>

      <section id="visit" className="section contact-section">
        <div>
          <p className="eyebrow">Visit</p>
          <h2>Rewari flagship location.</h2>
          <p className="section-intro">
            A premium salon destination for hair, skin, grooming, and bridal care in Rewari. Add the exact Google Maps embed here once the final storefront landmark is confirmed.
          </p>
          <div className="contact-note-list">
            <span>Landmark-ready address block</span>
            <span>Parking and arrival notes</span>
            <span>Reception contact for confirmed appointments</span>
          </div>
        </div>
        <div className="map-card">
          <ImagePlaceholder label="Map location - Rewari, Haryana" className="map-placeholder" />
          <div className="map-card-details">
            <span>Location</span>
            <strong>{salon.address}</strong>
            <span>Phone</span>
            <strong>{salon.phone}</strong>
            <span>Email</span>
            <strong>{salon.email}</strong>
          </div>
        </div>
      </section>

      <section id="booking" className="section feature-row">
        <div>
          <p className="eyebrow">Booking Desk</p>
          <h2>Clear appointment requests for every service category.</h2>
          <p className="section-intro">
            Share the service, preferred date, and contact number. The booking desk checks service duration, specialist availability, and visit timing before confirmation.
          </p>
        </div>
        <div className="price-list">
          <span><strong>Hair</strong> Haircuts, spa, repair, color, and finish styling</span>
          <span><strong>Skin</strong> Facials, hydration, texture care, and repeat-visit guidance</span>
          <span><strong>Bridal</strong> Consultation-led makeup, hair, and occasion planning</span>
          <span><strong>Grooming</strong> Beard styling, clean cuts, and polished finishing</span>
        </div>
      </section>

      <section id="hours" className="section stats-band" aria-label="Contact highlights">
        <div><strong>10 AM - 8 PM</strong><span>Daily operating hours</span></div>
        <div><strong>Rewari flagship</strong><span>Premium salon and beauty house</span></div>
        <div><strong>Consultation-led</strong><span>Clear price, timing, and service direction</span></div>
      </section>
    </main>
  );
}
