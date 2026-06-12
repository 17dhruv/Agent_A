import Link from "next/link";
import { cookies } from "next/headers";

const navItems = [
  {
    label: "Home",
    href: "/",
    links: [
      ["Main page", "/", "Salon positioning, services, reviews, and visit planning"],
      ["Signature work", "/#signature", "Hair, skin, grooming, bridal, and transformation focus"],
      ["Reviews", "/#reviews", "Recent customer notes and service impressions"],
      ["FAQ", "/#faq", "Common visit, pricing, booking, and care questions"]
    ]
  },
  {
    label: "Services",
    href: "/services",
    links: [
      ["Hair studio", "/services#hair", "Cuts, hair spa, color, repair, and styling"],
      ["Skin and spa", "/services#skin", "Facials, care rituals, and consultation-led treatment"],
      ["Bridal desk", "/services#bridal", "Trial-led bridal, event, and occasion styling"]
    ]
  },
  {
    label: "About",
    href: "/about",
    links: [
      ["Team", "/about#team", "Senior specialists and service ownership"],
      ["Standards", "/about#standards", "Consultation, hygiene, timing, and service discipline"],
      ["Gallery", "/about#gallery", "Interior, styling stations, and transformation placeholders"]
    ]
  },
  {
    label: "Contact",
    href: "/contact",
    links: [
      ["Location", "/contact#visit", "Rewari, Haryana salon location and landmark details"],
      ["Booking desk", "/contact#booking", "Appointment request and visit preparation"],
      ["Hours", "/contact#hours", "Daily timings and reception contact details"]
    ]
  }
];

export async function Header() {
  const cookieStore = await cookies();
  const signedInPhone = cookieStore.get("salon_customer_phone")?.value;

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Luxe Studio Salon home">
        <span className="brand-mark">LS</span>
        <span>
          <strong>Luxe Studio</strong>
          <small>Rewari Salon & Beauty House</small>
        </span>
      </Link>

      <input id="nav-open-state" className="nav-state" type="checkbox" />
      <label className="nav-toggle" htmlFor="nav-open-state" aria-label="Toggle navigation" role="button" tabIndex={0}>
        Menu
      </label>

      <nav className="nav" aria-label="Primary navigation">
        {navItems.map((item) => (
          <div className="nav-item" key={item.href}>
            <Link className="nav-link" href={item.href}>
              {item.label}
            </Link>
            <div className="nav-menu">
              {item.links.map(([label, href, description]) => (
                <Link href={href} key={href}>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="header-tools">
        {signedInPhone ? (
          <div className="profile-menu">
            <button className="profile-trigger" type="button" aria-label="Customer profile menu">
              <span>{signedInPhone.slice(-2)}</span>
            </button>
            <div className="profile-dropdown">
              <div>
                <strong>Customer profile</strong>
                <small>{signedInPhone}</small>
              </div>
              <Link href="/dashboard#profile">Profile details</Link>
              <Link href="/dashboard#calendar">Visit calendar</Link>
              <Link href="/dashboard#upcoming">Upcoming bookings</Link>
              <Link href="/dashboard#history">Past visits</Link>
              <form action="/api/customer/sign-out" method="post">
                <button type="submit">Sign out</button>
              </form>
            </div>
          </div>
        ) : (
          <Link className="profile-signin" href="/sign-in">
            Sign in
          </Link>
        )}

        <Link className="header-action" href="/contact#booking">
          Book visit
        </Link>
        <span className="availability-dot">Open today</span>
      </div>
    </header>
  );
}
