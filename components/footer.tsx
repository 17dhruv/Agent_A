import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer mega-footer">
      <section className="footer-cta reveal-on-scroll" data-reveal="up">
        <div>
          <p className="eyebrow">Plan a Visit</p>
          <h2>Polished salon care, clear information, and help when you need it.</h2>
        </div>
        <div className="actions">
          <Link className="button primary" href="/services">
            View services
          </Link>
          <Link className="button secondary" href="/contact">
            Contact salon
          </Link>
        </div>
      </section>

      <section className="footer-directory" aria-label="Footer directory">
        <div className="footer-brand reveal-on-scroll" data-reveal="card">
          <span className="brand-mark">LS</span>
          <strong>Luxe Studio</strong>
          <p>Premium hair, skin, grooming, and bridal care in Rewari, Haryana.</p>
        </div>

        <div className="reveal-on-scroll" data-reveal="card">
          <h3>Studio</h3>
          <Link href="/about">About</Link>
          <Link href="/about#team">Team</Link>
          <Link href="/about#gallery">Gallery</Link>
          <Link href="/contact#hours">Hours</Link>
        </div>

        <div className="reveal-on-scroll" data-reveal="card">
          <h3>Services</h3>
          <Link href="/services#hair">Hair studio</Link>
          <Link href="/services#skin">Skin and spa</Link>
          <Link href="/services#bridal">Bridal desk</Link>
          <Link href="/contact#booking">Booking desk</Link>
        </div>

        <div className="reveal-on-scroll" data-reveal="card">
          <h3>Contact</h3>
          <span>Rewari, Haryana</span>
          <span>+91 98123 40987</span>
          <span>care@luxestudiorewari.example</span>
          <span>10:00 AM - 8:00 PM</span>
        </div>

        <div className="reveal-on-scroll" data-reveal="card">
          <h3>Customer</h3>
          <Link href="/sign-in">Customer portal</Link>
          <Link href="/dashboard#upcoming">Upcoming visits</Link>
          <Link href="/services">Plan next service</Link>
          <Link href="/contact#booking">Booking desk</Link>
        </div>
      </section>

      <section className="footer-bottom">
        <span>Luxe Studio Salon</span>
        <span>Privacy</span>
        <span>Terms</span>
        <span>Customer dashboard and booking support available online</span>
      </section>
    </footer>
  );
}
