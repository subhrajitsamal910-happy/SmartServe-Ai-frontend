import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/MyReviews.css";
import logo from "../../../assets/images/smart-serve-logo.png";
import ThemeToggle from "../../../theme/ThemeToggle";

const initialReviews = [
  {
    id: 1,
    provider: "Rahul Kumar",
    service: "Plumbing Service",
    date: "Dec 28, 2026",
    rating: 5,
    comment:
      "Excellent service! The plumber was on time and very professional. Highly recommended!",
    avatar: "👨🏻",
  },
  {
    id: 2,
    provider: "Priya Services",
    service: "Home Cleaning",
    date: "Dec 26, 2026",
    rating: 4,
    comment:
      "Very good service. The team was polite and completed the cleaning properly.",
    avatar: "👩🏻",
  },
  {
    id: 3,
    provider: "Amit Electrical Works",
    service: "Electrical Service",
    date: "Dec 24, 2026",
    rating: 5,
    comment:
      "Great experience! The issue was resolved quickly and professionally.",
    avatar: "👨🏽",
  },
  {
    id: 4,
    provider: "Sneha Car Care",
    service: "Car Service",
    date: "Dec 22, 2026",
    rating: 4,
    comment:
      "Good service and affordable pricing. I would definitely book again!",
    avatar: "👩🏽",
  },
];

const ratingBreakdown = [
  { stars: 5, percentage: 60 },
  { stars: 4, percentage: 25 },
  { stars: 3, percentage: 10 },
  { stars: 2, percentage: 3 },
  { stars: 1, percentage: 2 },
];

function Stars({ rating }) {
  return (
    <span
      className="customer-review-stars"
      aria-label={`${rating} out of 5 stars`}
    >
      {"★".repeat(Math.floor(rating))}
      {"☆".repeat(5 - Math.floor(rating))}
    </span>
  );
}

export default function MyReviews() {
  const [reviews] = useState(initialReviews);
  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All Services");

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        review.provider.toLowerCase().includes(search.toLowerCase()) ||
        review.service.toLowerCase().includes(search.toLowerCase()) ||
        review.comment.toLowerCase().includes(search.toLowerCase());

      const matchesService =
        serviceFilter === "All Services" || review.service === serviceFilter;

      return matchesSearch && matchesService;
    });
  }, [reviews, search, serviceFilter]);

  return (
    <div className="customer-reviews-page">
      <aside className="customer-reviews-sidebar">
        {/* <Link to="/customer/dashboard" className="customer-reviews-logo">
          <div className="customer-logo-icon">⌂</div>
          <h2>Smart Serve AI</h2>
          <p>Connect · Hire · Grow</p>
        </Link> */}

        <div className="customer-sidebar-brand">
          <img
            src={logo}
            alt="Smart Serve AI Logo"
            className="customer-brand-logo"
          />
        </div>

        <nav className="customer-reviews-nav">
          <Link to="/customer/dashboard">
            ⌂ <span>Dashboard</span>
          </Link>
          <Link to="/customer/bookings">
            ▣ <span>My Bookings</span>
          </Link>
          <Link to="/customer/payments">
            ▰ <span>My Payments</span>
          </Link>
          <Link to="/customer/reviews" className="active">
            ★ <span>My Reviews</span>
          </Link>
          <Link to="/customer/complaints">
            ☑ <span>My Complaints</span>
          </Link>
          <Link to="/customer/profile">
            ⚙ <span>Profile Settings</span>
          </Link>
          <Link to="/customer/notifications">
            ♟ <span>Notifications</span>
            <b>3</b>
          </Link>
          <Link to="/customer/support">
            ? <span>Help & Support</span>
          </Link>
        </nav>

        <Link to="/login" className="customer-reviews-logout">
          ⇥ <span>Logout</span>
        </Link>
      </aside>

      <main className="customer-reviews-main">
        <header className="customer-reviews-topbar">
          <div className="customer-reviews-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search services and reviews..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="customer-reviews-user">
            <ThemeToggle />
            <button type="button" className="customer-reviews-bell">
              ♟<span>3</span>
            </button>
            <div className="customer-user-avatar">👨🏻</div>
            <div className="customer-user-details">
              <strong>Amit Sharma</strong>
              <small>Customer</small>
            </div>
            <span>⌄</span>
          </div>
        </header>

        <section className="customer-reviews-banner">
          <div className="customer-banner-icon">★</div>
          <div>
            <h1>My Reviews & Ratings</h1>
            <p>
              Manage and view the reviews you have shared with service providers
            </p>
          </div>
          <div className="customer-banner-message">
            <strong>
              Your Feedback
              <br />
              Makes a Difference!
            </strong>
            <span>⭐</span>
          </div>
        </section>

        <section className="customer-review-stats">
          <article className="customer-stat-card">
            <div className="customer-stat-icon purple">★</div>
            <div>
              <h2>4.7</h2>
              <p>Average Rating Given</p>
              <Stars rating={5} />
            </div>
          </article>

          <article className="customer-stat-card">
            <div className="customer-stat-icon blue">▤</div>
            <div>
              <h2>24</h2>
              <p>Total Reviews Given</p>
            </div>
          </article>

          <article className="customer-stat-card">
            <div className="customer-stat-icon green">✓</div>
            <div>
              <h2>20</h2>
              <p>Positive Reviews</p>
            </div>
          </article>

          <article className="customer-stat-card">
            <div className="customer-stat-icon orange">◷</div>
            <div>
              <h2>2</h2>
              <p>Pending Reviews</p>
            </div>
          </article>
        </section>

        <section className="customer-reviews-layout">
          <div className="customer-all-reviews">
            <div className="customer-section-heading">
              <h2>★ My Submitted Reviews</h2>

              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                aria-label="Filter reviews by service"
              >
                <option>All Services</option>
                <option>Plumbing Service</option>
                <option>Home Cleaning</option>
                <option>Electrical Service</option>
                <option>Car Service</option>
              </select>
            </div>

            <div className="customer-review-list">
              {filteredReviews.length > 0 ? (
                filteredReviews.map((review) => (
                  <article className="customer-review-item" key={review.id}>
                    <div className="customer-provider-avatar">
                      {review.avatar}
                    </div>

                    <div className="customer-review-details">
                      <h3>{review.provider}</h3>
                      <p className="customer-review-meta">
                        {review.service} · {review.date}
                      </p>

                      <div className="customer-review-rating">
                        <Stars rating={review.rating} />
                        <strong>{review.rating}.0</strong>
                      </div>

                      <p className="customer-review-comment">
                        {review.comment}
                      </p>
                    </div>

                    <span className="customer-review-badge">✓ Submitted</span>
                  </article>
                ))
              ) : (
                <p className="customer-empty-reviews">
                  No reviews found. Try another search or filter.
                </p>
              )}
            </div>
          </div>

          <div className="customer-reviews-right">
            <section className="customer-rating-breakdown">
              <h2>▥ Rating Breakdown</h2>

              <div className="customer-breakdown-list">
                {ratingBreakdown.map((item) => (
                  <div className="customer-breakdown-row" key={item.stars}>
                    <span>★</span>
                    <label>{item.stars} Stars</label>
                    <div className="customer-rating-bar">
                      <span style={{ width: `${item.percentage}%` }} />
                    </div>
                    <strong>{item.percentage}%</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="customer-review-tip">
              <div className="customer-tip-icon">💡</div>
              <div>
                <h2>Your Feedback Matters!</h2>
                <p>
                  Your reviews help other customers choose the right service
                  provider and encourage providers to improve their services.
                </p>
              </div>
            </section>

            <section className="customer-review-summary">
              <h2>Review Summary</h2>
              <p>
                Services reviewed <strong>4</strong>
              </p>
              <p>
                Highest rating <strong>5 Stars</strong>
              </p>
              <p>
                Latest review <strong>Dec 28, 2026</strong>
              </p>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
