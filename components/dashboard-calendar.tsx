"use client";

import { useMemo, useState } from "react";
import type { BookingRecord } from "@/lib/salon-repository";

function toDateKey(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
}

function formatMonth(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(value);
}

function formatCalendarDay(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(value);
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(value));
}

export function DashboardCalendar({ bookings }: { bookings: BookingRecord[] }) {
  const today = useMemo(() => new Date(), []);
  const bookingDates = useMemo(() => {
    const dates = new Map<string, BookingRecord[]>();
    for (const booking of bookings) {
      const key = toDateKey(booking.startsAt);
      dates.set(key, [...(dates.get(key) || []), booking]);
    }
    return dates;
  }, [bookings]);
  const [selectedKey, setSelectedKey] = useState([...bookingDates.keys()].sort()[0] || toDateKey(today));

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const cells: Array<Date | null> = [];
  for (let index = 0; index < monthStart.getDay(); index += 1) cells.push(null);
  for (let day = 1; day <= monthEnd.getDate(); day += 1) cells.push(new Date(today.getFullYear(), today.getMonth(), day));

  const selectedBookings = bookingDates.get(selectedKey) || [];

  return (
    <section id="calendar" className="dashboard-panel calendar-panel">
      <div className="panel-heading">
        <p className="eyebrow">Calendar</p>
        <h2>{formatMonth(today)}</h2>
      </div>
      <div className="calendar-weekdays" aria-hidden="true">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="booking-calendar">
        {cells.map((date, index) => {
          const key = date ? toDateKey(date) : `empty-${index}`;
          const hasBooking = date ? bookingDates.has(key) : false;
          const isToday = date ? key === toDateKey(today) : false;
          const isSelected = key === selectedKey;
          return (
            <button
              className={`calendar-cell ${hasBooking ? "has-booking" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}`}
              key={key}
              type="button"
              disabled={!date}
              onClick={() => date && setSelectedKey(key)}
              aria-label={date ? `${formatCalendarDay(date)}${hasBooking ? ", booking scheduled" : ""}` : "Empty calendar day"}
            >
              {date ? (
                <>
                  <span>{date.getDate()}</span>
                  {hasBooking ? <strong>{bookingDates.get(key)!.length}</strong> : null}
                </>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="calendar-details">
        <strong>{selectedBookings.length ? formatCalendarDay(new Date(selectedKey)) : "No upcoming date selected"}</strong>
        {selectedBookings.length ? (
          selectedBookings.map((booking) => (
            <span key={booking.id}>
              {booking.serviceName} at {formatTime(booking.startsAt)}
            </span>
          ))
        ) : (
          <span>Your confirmed visits will be highlighted here.</span>
        )}
      </div>
    </section>
  );
}
