import Link from "next/link";
import { ImagePlaceholder } from "@/components/image-placeholder";

const signatureWork = [
  ["Signature hair transformations", "Cut, color, repair, and finishing shaped around the client's face, routine, and occasion."],
  ["Bridal and occasion-ready styling", "Consultation-led looks for weddings, events, shoots, and important celebrations."],
  ["Skin and facial care", "Treatment guidance for glow, texture, hydration, and repeat care without rushed decisions."],
  ["Hair spa and repair rituals", "Frizz, dryness, and damage-focused services with a clear time and price before the visit."],
  ["Grooming and finishing", "Clean beard styling, polished cuts, and refined finishing for everyday presentation."]
];

const services = [
  ["Haircut and styling", "Precision cut, wash, finish, and styling guidance for everyday wear or an occasion-ready look.", "From Rs 799 - 45 min", "Haircut"],
  ["Hair spa and repair", "A care-focused ritual for dryness, frizz, dullness, and damaged texture.", "From Rs 1,499 - 90 min", "Hair spa"],
  ["Hair color", "Color consultation, shade direction, and finish planning with senior stylist guidance.", "From Rs 2,499 - 120 min", "Color"],
  ["Premium facial", "Skin-focused facial care with consultation-led product and treatment selection.", "From Rs 1,999 - 75 min", "Facial"],
  ["Beard and grooming", "Clean shaping, detailing, and finishing for a sharper daily look.", "From Rs 399 - 30 min", "Grooming"],
  ["Bridal consultation", "A planned consultation for makeup, hair, skin prep, and event-day readiness.", "From Rs 4,999 - 120 min", "Bridal"]
];

const specialists = [
  ["Rahul", "Senior Hair Stylist", "Cuts, color, grooming, and finish-led transformations."],
  ["Priya", "Skin and Spa Specialist", "Facials, hair spa, care rituals, and consultation-led treatments."],
  ["Neha", "Makeup and Bridal Artist", "Bridal planning, occasion looks, skin prep, and styling direction."]
];

const experience = [
  ["Clear consultation", "Every visit begins with a service direction, price range, and expected timing."],
  ["Premium products", "Treatments are positioned around care quality, comfort, and finish."],
  ["Appointment discipline", "Customers know the slot, service time, and specialist before they arrive."],
  ["Specialist-led service", "The right team member is matched to the service category and need."]
];

const testimonials = [
  ["The haircut felt tailored, not rushed. The finish stayed clean even the next day.", "Aarav M.", "Haircut"],
  ["Hair spa consultation was clear and the result felt premium from start to finish.", "Naina S.", "Hair spa"],
  ["The bridal trial helped me understand the full look before the event week.", "Ritika V.", "Bridal"],
  ["They understood my color concern before suggesting anything. Very premium.", "Mehak A.", "Color"],
  ["The facial was calm, clean, and properly explained.", "Ishita R.", "Facial"],
  ["Booking and service timing felt organized. No confusion.", "Kabir S.", "Grooming"],
  ["Interior, staff behavior, and finish all felt consistent.", "Sanya K.", "Salon visit"],
  ["The consultation gave me a clear prep plan.", "Avni P.", "Bridal prep"],
  ["Clean service, polite team, and a very polished finish.", "Rohan D.", "Styling"],
  ["The stylist explained what would suit my face shape.", "Mira L.", "Haircut"],
  ["Loved the calm experience. Nothing felt rushed.", "Tanya B.", "Spa"],
  ["Good pricing clarity before the appointment.", "Dev P.", "Consultation"]
];

const faqs = [
  ["Do I need an appointment?", "Appointments are recommended so the right specialist and time slot can be reserved before you arrive."],
  ["Can I check prices before visiting?", "Yes. Starting prices and service duration are shared clearly before the appointment is confirmed."],
  ["Which service should I choose for dry or frizzy hair?", "A hair spa or repair consultation is usually the first step. The specialist can suggest care after checking your hair texture."],
  ["Do you handle bridal or event looks?", "Yes. Bridal and occasion styling begins with a consultation so the final look, prep, and schedule are planned properly."],
  ["Can I reschedule or cancel?", "Yes. Share your booking details with the salon desk and the next available options can be checked."]
];

export default function HomePage() {
  return (
    <main>
      <section className="hero section salon-hero">
        <div className="hero-copy reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Rewari Flagship</p>
          <h1>Luxury hair, skin, grooming, and bridal care for polished everyday beauty.</h1>
          <p className="lead">
            Luxe Studio brings senior specialists, consultation-led services, and refined salon care together for transformations that feel personal, calm, and beautifully finished.
          </p>
          <div className="actions">
            <Link className="button primary" href="/services">
              Explore Services
            </Link>
            <Link className="button secondary" href="/contact#booking">
              Book a Visit
            </Link>
          </div>
        </div>
        <div className="reveal-on-scroll" data-reveal="image" data-delay="180ms">
          <ImagePlaceholder label="Signature salon visual" className="hero-image" />
        </div>
      </section>

      <section id="signature" className="section signature-section">
        <div className="section-heading reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Signature Work</p>
          <h2>Known for thoughtful transformations and occasion-ready styling.</h2>
        </div>
        <div className="signature-grid">
          {signatureWork.map(([title, body]) => (
            <article className="signature-card reveal-on-scroll" data-reveal="card" key={title}>
              <span />
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section split-section featured-services">
        <div className="reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Featured Services</p>
          <h2>Everything a premium salon visit should make simple.</h2>
          <p className="section-intro">
            Choose from focused service categories with clear timing, starting prices, and specialist-led care.
          </p>
          <Link className="text-link" href="/services">
            View complete service menu
          </Link>
        </div>
        <div className="service-grid expanded">
          {services.map(([title, body, meta, label]) => (
            <article className="service-card reveal-on-scroll" data-reveal="card" key={title}>
              <ImagePlaceholder label={label} className="service-image" />
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
                <span>{meta}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section transformation-section">
        <div className="section-heading wide reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Transformations</p>
          <h2>Visual proof belongs here: interiors, before-after work, bridal looks, and styling stations.</h2>
        </div>
        <div className="showcase-grid">
          <div className="reveal-on-scroll" data-reveal="image"><ImagePlaceholder label="Before and after" className="showcase-large" /></div>
          <div className="reveal-on-scroll" data-reveal="image"><ImagePlaceholder label="Bridal look" className="showcase-tile" /></div>
          <div className="reveal-on-scroll" data-reveal="image"><ImagePlaceholder label="Styling bay" className="showcase-tile" /></div>
          <div className="reveal-on-scroll" data-reveal="image"><ImagePlaceholder label="Salon interior" className="showcase-wide" /></div>
        </div>
      </section>

      <section className="section specialists-section">
        <div className="section-heading reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Specialists</p>
          <h2>Senior specialists for every service category.</h2>
        </div>
        <div className="profile-grid">
          {specialists.map(([name, role, body]) => (
            <article className="reveal-on-scroll" data-reveal="card" key={name}>
              <ImagePlaceholder label={name} className="profile-image" />
              <h3>{name}</h3>
              <strong>{role}</strong>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section experience-section">
        <div className="reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Client Experience</p>
          <h2>A polished salon experience from inquiry to appointment.</h2>
          <p className="section-intro">
            The best salon visit does not feel uncertain. Customers should understand what they are booking, who will serve them, how long it takes, and what care direction fits their need.
          </p>
        </div>
        <div className="experience-grid">
          {experience.map(([title, body]) => (
            <article className="reveal-on-scroll" data-reveal="card" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="reviews" className="section reviews-section">
        <div className="reviews-heading reveal-on-scroll" data-reveal="up">
          <p className="eyebrow">Recent Reviews</p>
          <h2>Customer notes from recent visits.</h2>
        </div>
        <div className="horizontal-reviews reveal-on-scroll" data-reveal="up" aria-label="Recent customer reviews">
          <div className="horizontal-review-track">
            {[...testimonials, ...testimonials].map(([quote, name, service], index) => (
              <article className="mini-review-card" key={`${name}-${index}`}>
                <div className="review-person">
                  <span className="review-avatar">{name.slice(0, 1)}</span>
                  <div>
                    <strong>{name}</strong>
                    <small>reviewed {service}</small>
                  </div>
                </div>
                <div className="review-stars" aria-label="5 star rating">★★★★★</div>
                <p>{quote}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="faq" className="section faq-section">
        <div className="section-heading reveal-on-scroll" data-reveal="left">
          <p className="eyebrow">Questions</p>
          <h2>Core details before you plan a visit.</h2>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer]) => (
            <details className="faq-item reveal-on-scroll" data-reveal="up" key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

    </main>
  );
}
