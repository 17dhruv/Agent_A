import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardCalendar } from "@/components/dashboard-calendar";
import { getCustomerDashboard, type BookingRecord } from "@/lib/salon-repository";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(new Date(value));
}

function BookingList({ bookings, empty }: { bookings: BookingRecord[]; empty: string }) {
  if (!bookings.length) return <p className="empty-state">{empty}</p>;

  return (
    <div className="dashboard-bookings">
      {bookings.map((booking) => (
        <article className="dashboard-booking-card" key={booking.id}>
          <div>
            <strong>{booking.serviceName}</strong>
            <span>{formatDateTime(booking.startsAt)}</span>
          </div>
          <div>
            <span>Specialist</span>
            <strong>{booking.staffName}</strong>
          </div>
          <span className={`status-pill ${booking.status}`}>{booking.status}</span>
        </article>
      ))}
    </div>
  );
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const phone = cookieStore.get("salon_customer_phone")?.value;
  if (!phone) redirect("/sign-in");

  const { customer, upcomingBookings, pastBookings } = await getCustomerDashboard(phone);

  return (
    <main>
      <section className="section dashboard-hero">
        <div>
          <p className="eyebrow">Customer Dashboard</p>
          <h1>Your salon visits in one calm view.</h1>
          <p className="lead">Track upcoming bookings, past services, and profile details connected to your mobile number.</p>
        </div>
        <form action="/api/customer/sign-out" method="post">
          <button className="button secondary" type="submit">
            Sign out
          </button>
        </form>
      </section>

      <section className="section dashboard-grid">
        <aside id="profile" className="dashboard-panel profile-panel">
          <p className="eyebrow">Your Details</p>
          <h2>{customer?.name || "Salon Customer"}</h2>
          <dl>
            <div>
              <dt>Mobile</dt>
              <dd>{phone}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{customer?.email || "Not added yet"}</dd>
            </div>
            <div>
              <dt>Total bookings</dt>
              <dd>{upcomingBookings.length + pastBookings.length}</dd>
            </div>
          </dl>
          <Link className="text-link" href="/contact#booking">
            Book another visit
          </Link>
        </aside>

        <div className="dashboard-main">
          <DashboardCalendar bookings={upcomingBookings} />

          <section id="upcoming" className="dashboard-panel">
            <div className="panel-heading">
              <p className="eyebrow">Upcoming</p>
              <h2>Upcoming bookings</h2>
            </div>
            <BookingList bookings={upcomingBookings} empty="No upcoming bookings yet. Use the booking desk to plan your next visit." />
          </section>

          <section id="history" className="dashboard-panel">
            <div className="panel-heading">
              <p className="eyebrow">History</p>
              <h2>Past details</h2>
            </div>
            <BookingList bookings={pastBookings} empty="No past bookings found for this number yet." />
          </section>
        </div>
      </section>
    </main>
  );
}
