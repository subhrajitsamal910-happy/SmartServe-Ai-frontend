import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/CustomerDashboard.css";

// Your actual Smart Serve AI logo
import logo from "../../../assets/images/smart-serve-logo.png";
import ThemeToggle from "../../../theme/ThemeToggle";

const categories = [
  { name: "Home Cleaning", icon: "🧹" },
  { name: "Plumbing", icon: "🔧" },
  { name: "Electrical", icon: "⚡" },
  { name: "Car Services", icon: "🚘" },
  { name: "Computer Repair", icon: "💻" },
  { name: "Catering", icon: "🍽️" },
  { name: "Pet Care", icon: "🐾" },
  { name: "Painting", icon: "🖌️" },
  { name: "More", icon: "•••" },
];

const navigation = [
  { label: "Dashboard", icon: "⌂", path: "/customer/dashboard" },
  { label: "Browse Services", icon: "♧", path: "/customer/browse-services" },
  { label: "My Bookings", icon: "▦", path: "/customer/bookings" },
  { label: "Payments", icon: "▣", path: "/customer/payments" },
  { label: "Reviews & Ratings", icon: "★", path: "/customer/reviews" },
  {
    label: "Notifications",
    icon: "♟",
    path: "/customer/notifications",
    badge: 3,
  },
  { label: "My Profile", icon: "♙", path: "/customer/profile" },
  { label: "Customer Support", icon: "◉", path: "/customer/support" },
];

function CustomerDashboard() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  const openCategory = (categoryName) => {
    navigate(
      `/customer/browse-services?category=${encodeURIComponent(categoryName)}`,
    );
  };

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <main className="customer-dashboard">
      {/* Sidebar */}
      <aside className="customer-sidebar">
        {/* Actual Smart Serve AI Logo */}
        <div className="customer-sidebar-brand">
          <img
            src={logo}
            alt="Smart Serve AI Logo"
            className="customer-brand-logo"
          />
        </div>

        <nav className="customer-sidebar-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === "/customer/dashboard"}
              className={({ isActive }) =>
                `customer-nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="customer-nav-icon">{item.icon}</span>
              <span>{item.label}</span>

              {item.badge && (
                <span className="customer-nav-badge">{item.badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="customer-logout-button"
          onClick={handleLogout}
        >
          <span>⇥</span> Logout
        </button>
      </aside>

      {/* Main Content */}
      <section className="customer-main">
        {/* Topbar */}
        <header className="customer-topbar">
          <div className="customer-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search for services..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  navigate(
                    `/customer/browse-services?search=${encodeURIComponent(search)}`,
                  );
                }
              }}
            />
          </div>

          <div className="customer-topbar-actions">
            <ThemeToggle />
            {/* Notifications */}
            <div className="customer-dropdown-wrapper">
              <button
                type="button"
                className="customer-notification-button"
                aria-label="Notifications"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
              >
                ♟<span className="topbar-notification-badge">3</span>
              </button>

              {showNotifications && (
                <div className="customer-dropdown notification-dropdown">
                  <h3>Notifications</h3>
                  <p>Your Home Cleaning booking is confirmed.</p>
                  <p>Your recent payment was successful.</p>

                  <NavLink to="/customer/notifications">
                    View all notifications
                  </NavLink>
                </div>
              )}
            </div>

            {/* Customer Profile */}
            <div className="customer-dropdown-wrapper">
              <button
                type="button"
                className="customer-profile-button"
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
              >
                <span className="customer-avatar">H</span>
                <strong>HAPPY</strong>
                <span className="profile-chevron">⌄</span>
              </button>

              {showProfileMenu && (
                <div className="customer-dropdown profile-dropdown">
                  <strong>HAPPY</strong>

                  <NavLink to="/customer/profile">My Profile</NavLink>

                  <button type="button" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="customer-dashboard-content">
          {/* Welcome Banner */}
          <section className="customer-welcome-banner">
            <div className="welcome-banner-copy">
              <div className="welcome-heading">
                <span className="welcome-wave">👋</span>
                <h1>Welcome back, HAPPY!</h1>
              </div>

              <p>Find the best services, book easily and get more done!</p>
            </div>

            <div className="welcome-illustration" aria-hidden="true">
              <div className="welcome-decoration decoration-one"></div>
              <div className="welcome-decoration decoration-two"></div>

              <div className="welcome-person">
                <div className="welcome-person-hair"></div>
                <div className="welcome-person-face">😊</div>
                <div className="welcome-person-body">👍</div>
              </div>

              <div className="welcome-laptop">●</div>
            </div>
          </section>

          {/* Statistics */}
          <section className="customer-statistics">
            <article className="customer-stat-card bookings-stat">
              <div className="stat-icon">▦</div>
              <div className="stat-details">
                <h2>2</h2>
                <p>Total Bookings</p>
              </div>
              <span className="stat-arrow">➜</span>
            </article>

            <article className="customer-stat-card spending-stat">
              <div className="stat-icon">▣</div>
              <div className="stat-details">
                <h2>₹2,500</h2>
                <p>Total Spent</p>
              </div>
              <span className="stat-arrow">➜</span>
            </article>

            <article className="customer-stat-card rating-stat">
              <div className="stat-icon">★</div>
              <div className="stat-details">
                <h2>4.8</h2>
                <p>Your Rating</p>
              </div>
              <span className="stat-arrow">➜</span>
            </article>

            <article className="customer-stat-card notifications-stat">
              <div className="stat-icon">♟</div>
              <div className="stat-details">
                <h2>3</h2>
                <p>New Notifications</p>
              </div>
              <span className="stat-arrow">➜</span>
            </article>
          </section>

          {/* Dashboard Grid */}
          <div className="customer-dashboard-grid">
            {/* Service Categories */}
            <section className="customer-panel categories-panel">
              <div className="customer-panel-heading">
                <h2>
                  <span>▦</span> Service Categories
                </h2>

                <button
                  type="button"
                  onClick={() => navigate("/customer/browse-services")}
                >
                  View All →
                </button>
              </div>

              <div className="customer-category-grid">
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((category) => (
                    <button
                      type="button"
                      className="customer-category-card"
                      key={category.name}
                      onClick={() => openCategory(category.name)}
                    >
                      <span>{category.icon}</span>
                      <strong>{category.name}</strong>
                    </button>
                  ))
                ) : (
                  <p className="no-categories">
                    No matching service categories found.
                  </p>
                )}
              </div>
            </section>

            {/* Upcoming Booking */}
            <section className="customer-panel upcoming-panel">
              <div className="customer-panel-heading">
                <h2>
                  <span>▦</span> Your Upcoming Booking
                </h2>

                <button
                  type="button"
                  onClick={() => navigate("/customer/bookings")}
                >
                  View All →
                </button>
              </div>

              <div className="upcoming-booking-content">
                <div className="cleaning-image-placeholder">
                  <span>🧹</span>
                  <small>Home Cleaning</small>
                </div>

                <div className="upcoming-booking-details">
                  <h3>Home Cleaning Service</h3>

                  <p>
                    <span>▦</span> 26 Dec 2026 · 10:00 AM – 12:00 PM
                  </p>

                  <p>
                    <span>●</span> Bhubaneswar, Odisha
                  </p>

                  <span className="booking-confirmed">✓ Confirmed</span>

                  <button
                    type="button"
                    className="track-service-button"
                    onClick={() => navigate("/customer/bookings")}
                  >
                    Track Service →
                  </button>
                </div>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="customer-panel quick-actions-panel">
              <div className="customer-panel-heading">
                <h2>
                  <span>ϟ</span> Quick Actions
                </h2>
              </div>

              <div className="quick-actions-grid">
                <button
                  type="button"
                  className="quick-action-card primary-action"
                  onClick={() => navigate("/customer/browse-services")}
                >
                  <span>▦</span>
                  <strong>Book a Service</strong>
                </button>

                <button
                  type="button"
                  className="quick-action-card"
                  onClick={() => navigate("/customer/payments")}
                >
                  <span>▣</span>
                  <strong>Make Payment</strong>
                </button>

                <button
                  type="button"
                  className="quick-action-card"
                  onClick={() => navigate("/customer/reviews")}
                >
                  <span>★</span>
                  <strong>Give Review</strong>
                </button>

                <button
                  type="button"
                  className="quick-action-card"
                  onClick={() => navigate("/customer/support")}
                >
                  <span>◉</span>
                  <strong>Contact Support</strong>
                </button>
              </div>
            </section>

            {/* Recent Activity */}
            <section className="customer-panel recent-activity-panel">
              <div className="customer-panel-heading">
                <h2>
                  <span>◷</span> Recent Activity
                </h2>

                <button
                  type="button"
                  onClick={() => navigate("/customer/notifications")}
                >
                  View All →
                </button>
              </div>

              <div className="activity-item">
                <span className="activity-icon activity-success">✓</span>

                <div>
                  <strong>Booking Confirmed</strong>
                  <p>Your booking for Home Cleaning is confirmed.</p>
                </div>

                <small>2 hours ago</small>
              </div>

              <div className="activity-item">
                <span className="activity-icon activity-payment">▣</span>

                <div>
                  <strong>Payment Successful</strong>
                  <p>₹1,200 payment received.</p>
                </div>

                <small>1 day ago</small>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CustomerDashboard;
