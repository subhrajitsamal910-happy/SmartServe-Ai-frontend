import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/MyBookings.css";
import logo from "../../../assets/images/smart-serve-logo.png";
import ThemeToggle from "../../../theme/ThemeToggle";
const initialBookings = [
  {
    id: "SSB00124",
    service: "Home Cleaning Service",
    location: "Bhubaneswar, Odisha",
    date: "26 Dec 2026",
    time: "10:00 AM – 12:00 PM",
    rating: "4.8",
    reviews: 120,
    status: "Upcoming",
    image: "🧹",
    description: "Professional home cleaning service.",
  },
  {
    id: "SSB00120",
    service: "Plumbing Service",
    location: "Cuttack, Odisha",
    date: "20 Dec 2026",
    time: "02:00 PM – 04:00 PM",
    rating: "4.7",
    reviews: 98,
    status: "Completed",
    image: "🔧",
    description: "Plumbing inspection and repair service.",
  },
  {
    id: "SSB00118",
    service: "Electrical Service",
    location: "Puri, Odisha",
    date: "15 Dec 2026",
    time: "11:00 AM – 01:00 PM",
    rating: "4.5",
    reviews: 75,
    status: "Cancelled",
    image: "⚡",
    description: "Electrical maintenance and repair service.",
  },
  {
    id: "SSB00115",
    service: "Car Service",
    location: "Bhubaneswar, Odisha",
    date: "10 Dec 2026",
    time: "09:00 AM – 11:00 AM",
    rating: "4.9",
    reviews: 110,
    status: "Completed",
    image: "🚗",
    description: "Vehicle inspection and maintenance service.",
  },
];

const filters = [
  { label: "All Bookings", value: "All", icon: "▦" },
  { label: "Upcoming", value: "Upcoming", icon: "◷" },
  { label: "Completed", value: "Completed", icon: "✓" },
  { label: "Cancelled", value: "Cancelled", icon: "⊗" },
];

function MyBookings() {
  const [bookings, setBookings] = useState(initialBookings);
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [message, setMessage] = useState("");

  const counts = useMemo(
    () => ({
      All: bookings.length,
      Upcoming: bookings.filter((b) => b.status === "Upcoming").length,
      Completed: bookings.filter((b) => b.status === "Completed").length,
      Cancelled: bookings.filter((b) => b.status === "Cancelled").length,
    }),
    [bookings],
  );

  const visibleBookings =
    activeFilter === "All"
      ? bookings
      : bookings.filter((booking) => booking.status === activeFilter);

  const cancelBooking = (id) => {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === id ? { ...booking, status: "Cancelled" } : booking,
      ),
    );
    setSelectedBooking(null);
    setMessage("Your booking has been cancelled successfully.");
  };

  const downloadInvoice = (booking) => {
    const invoice = [
      "SMART SERVE AI",
      "Booking Invoice",
      "------------------------------",
      `Booking ID: ${booking.id}`,
      `Service: ${booking.service}`,
      `Location: ${booking.location}`,
      `Date: ${booking.date}`,
      `Time: ${booking.time}`,
      `Status: ${booking.status}`,
      "------------------------------",
      "Demo invoice - prototype only.",
    ].join("\n");

    const file = new Blob([invoice], { type: "text/plain" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-${booking.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bookings-dashboard">
      <aside className="bookings-sidebar">
        <div className="customer-sidebar-brand">
          <img
            src={logo}
            alt="Smart Serve AI Logo"
            className="customer-brand-logo"
          />
        </div>

        <nav className="bookings-nav">
          <NavLink to="/customer/dashboard" className="bookings-nav-link">
            <span>⌂</span> Dashboard
          </NavLink>
          <NavLink to="/customer/browse-services" className="bookings-nav-link">
            <span>⌕</span> Browse Services
          </NavLink>
          <NavLink
            to="/customer/bookings"
            className={({ isActive }) =>
              `bookings-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span>▦</span> My Bookings
          </NavLink>
          <NavLink to="/customer/payments" className="bookings-nav-link">
            <span>▣</span> Payments
          </NavLink>
          <NavLink to="/customer/reviews" className="bookings-nav-link">
            <span>★</span> Reviews &amp; Ratings
          </NavLink>
          <NavLink to="/customer/notifications" className="bookings-nav-link">
            <span>♟</span> Notifications
            <small className="bookings-notification-count">3</small>
          </NavLink>
          <NavLink to="/customer/profile" className="bookings-nav-link">
            <span>♙</span> My Profile
          </NavLink>
          <NavLink to="/customer/support" className="bookings-nav-link">
            <span>◉</span> Customer Support
          </NavLink>
        </nav>

        <button
          className="bookings-logout"
          onClick={() => (window.location.href = "/login")}
        >
          ⇥ <span>Logout</span>
        </button>
      </aside>

      <main className="bookings-main">
        <header className="bookings-topbar">
          <label className="bookings-search">
            <span>⌕</span>
            <input type="search" placeholder="Search for services..." />
          </label>

          <div className="bookings-topbar-right">
            <ThemeToggle />
            <button
              className="bookings-bell"
              aria-label="Notifications"
              onClick={() => (window.location.href = "/customer/notifications")}
            >
              ♟<span>3</span>
            </button>
            <div className="bookings-user-avatar">H</div>
            <strong>HAPPY</strong>
            <span>⌄</span>
          </div>
        </header>

        <section className="bookings-content">
          <div className="bookings-banner">
            <div className="bookings-banner-icon">▦</div>
            <div>
              <h1>My Bookings</h1>
              <p>Track and manage all your service bookings</p>
            </div>
            <div className="bookings-banner-art" aria-hidden="true">
              <span>🗓️</span>
              <span>👨🏻‍💻</span>
            </div>
          </div>

          {message && (
            <div className="bookings-message">
              {message}
              <button onClick={() => setMessage("")} aria-label="Dismiss">
                ×
              </button>
            </div>
          )}

          <div className="bookings-filter-row">
            {filters.map((filter) => (
              <button
                key={filter.value}
                className={`booking-filter ${
                  activeFilter === filter.value ? "selected" : ""
                }`}
                onClick={() => setActiveFilter(filter.value)}
              >
                <span>{filter.icon}</span>
                {filter.label} ({counts[filter.value]})
              </button>
            ))}
          </div>

          <section className="booking-list">
            {visibleBookings.length > 0 ? (
              visibleBookings.map((booking) => (
                <article className="booking-card" key={booking.id}>
                  <div className="booking-service-area">
                    <div
                      className={`booking-service-image ${booking.status.toLowerCase()}`}
                    >
                      {booking.image}
                    </div>

                    <div className="booking-service-info">
                      <h2>{booking.service}</h2>
                      <p>
                        <span>♦</span>
                        {booking.location}
                      </p>
                      <p>
                        <span>▦</span>
                        {booking.date} · {booking.time}
                      </p>
                      <div className="booking-rating">
                        <span>★★★★★</span>
                        <strong>{booking.rating}</strong>
                        <small>({booking.reviews} reviews)</small>
                      </div>
                    </div>
                  </div>

                  <div className="booking-status-area">
                    <span
                      className={`booking-status ${booking.status.toLowerCase()}`}
                    >
                      <b>
                        {booking.status === "Upcoming"
                          ? "◷"
                          : booking.status === "Completed"
                            ? "✓"
                            : "×"}
                      </b>
                      {booking.status}
                    </span>
                    <p>Booking ID: #{booking.id}</p>
                  </div>

                  <div className="booking-actions">
                    <button
                      className="booking-view-button"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      View Details <span>→</span>
                    </button>

                    {booking.status === "Upcoming" && (
                      <button
                        className="booking-cancel-button"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        ⊗ Cancel Booking
                      </button>
                    )}

                    {booking.status === "Completed" && (
                      <button
                        className="booking-invoice-button"
                        onClick={() => downloadInvoice(booking)}
                      >
                        ⇩ Download Invoice
                      </button>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <div className="booking-empty">
                <span>▦</span>
                <h2>No {activeFilter.toLowerCase()} bookings</h2>
                <p>Your bookings in this category will appear here.</p>
              </div>
            )}
          </section>
        </section>
      </main>

      {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <section
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="booking-modal-close"
              onClick={() => setSelectedBooking(null)}
              aria-label="Close"
            >
              ×
            </button>

            <h2 id="booking-modal-title">Booking Details</h2>
            <div className="booking-modal-service">
              <span>{selectedBooking.image}</span>
              <div>
                <strong>{selectedBooking.service}</strong>
                <small>Booking ID: #{selectedBooking.id}</small>
              </div>
            </div>

            <div className="booking-modal-details">
              <p>
                <strong>Status:</strong> {selectedBooking.status}
              </p>
              <p>
                <strong>Location:</strong> {selectedBooking.location}
              </p>
              <p>
                <strong>Date:</strong> {selectedBooking.date}
              </p>
              <p>
                <strong>Time:</strong> {selectedBooking.time}
              </p>
              <p>
                <strong>About:</strong> {selectedBooking.description}
              </p>
            </div>

            {selectedBooking.status === "Upcoming" && (
              <button
                className="booking-modal-cancel"
                onClick={() => cancelBooking(selectedBooking.id)}
              >
                Cancel This Booking
              </button>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default MyBookings;
