import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/CustomerSupport.css";
import logo from "../../../assets/images/smart-serve-logo.png";
import ThemeToggle from "../../../theme/ThemeToggle";
const faqs = [
  {
    question: "How can I book a service?",
    answer:
      "Go to Browse Services, select the service you need, choose a provider and preferred date, then confirm your booking.",
  },
  {
    question: "Can I cancel my booking?",
    answer:
      "Yes. Open My Bookings, select the booking you want to cancel, and follow the cancellation instructions.",
  },
  {
    question: "How do I make a payment?",
    answer:
      "You can make payments through the Payments section after selecting an available payment method.",
  },
  {
    question: "What if I face an issue with the service?",
    answer:
      "Contact our support team using this page. Include your booking details and a description of the issue.",
  },
];

function CustomerSupport() {
  const [activeFaq, setActiveFaq] = useState(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!subject || !message.trim()) {
      alert("Please select a subject and enter your message.");
      return;
    }

    // Frontend demonstration only.
    console.log({ subject, message, file });

    setSubmitted(true);
    setSubject("");
    setMessage("");
    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="customer-support-layout">
      {/* Sidebar */}
      <aside className="customer-sidebar">
        <div className="customer-brand">
          <div className="customer-sidebar-brand">
            <img
              src={logo}
              alt="Smart Serve AI Logo"
              className="customer-brand-logo"
            />
          </div>
        </div>

        <nav className="customer-navigation">
          <Link to="/customer/dashboard" className="customer-nav-link">
            <span>⌂</span> Dashboard
          </Link>

          <Link to="/customer/browse-services" className="customer-nav-link">
            <span>⌕</span> Browse Services
          </Link>

          <Link to="/customer/bookings" className="customer-nav-link">
            <span>▣</span> My Bookings
          </Link>

          <Link to="/customer/payments" className="customer-nav-link">
            <span>▤</span> Payments
          </Link>

          <Link to="/customer/reviews" className="customer-nav-link">
            <span>★</span> Reviews & Ratings
          </Link>

          <Link to="/customer/notifications" className="customer-nav-link">
            <span>♟</span> Notifications
            <span className="nav-notification-count">3</span>
          </Link>

          <Link to="/customer/profile" className="customer-nav-link">
            <span>♙</span> My Profile
          </Link>

          <Link to="/customer/support" className="customer-nav-link active">
            <span>♧</span> Customer Support
          </Link>
        </nav>

        <button
          className="customer-logout"
          onClick={() => {
            window.location.href = "/login";
          }}
        >
          ⇥ &nbsp; Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="customer-support-main">
        {/* Topbar */}
        <header className="customer-support-topbar">
          <div className="support-search">
            <span>⌕</span>
            <input type="text" placeholder="Search for services..." />
          </div>

          <div className="support-topbar-right">
            <ThemeToggle />
            <button className="support-bell" aria-label="Notifications">
              ♟<span>3</span>
            </button>

            <div className="support-user">
              <div className="support-avatar">H</div>
              <strong>HAPPY</strong>
              <span>⌄</span>
            </div>
          </div>
        </header>

        {/* Hero Banner */}
        <section className="support-hero">
          <div className="support-hero-icon">☏</div>

          <div className="support-hero-divider"></div>

          <div className="support-hero-content">
            <h1>Customer Support</h1>
            <p>We are here to help you! Get quick support for any issue.</p>
          </div>

          <div className="support-hero-illustration">
            <div className="support-speech">
              How can
              <br />
              we help you?
            </div>
            <div className="support-agent">👩🏻‍💻</div>
          </div>
        </section>

        {/* Main Grid */}
        <div className="support-content-grid">
          {/* Left Column */}
          <div className="support-left-column">
            <section className="support-panel get-support-panel">
              <h2 className="support-section-heading">Get Support</h2>

              <div className="support-options-grid">
                <a
                  href="https://example.com"
                  className="support-option-card"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("Live Chat will be available after integration.");
                  }}
                >
                  <div className="support-option-icon">●</div>
                  <div className="support-option-text">
                    <h3>Live Chat</h3>
                    <p>Chat with our support team instantly.</p>
                  </div>
                  <span className="support-option-arrow">›</span>
                </a>

                <a
                  href="mailto:support@smartserveai.com"
                  className="support-option-card"
                >
                  <div className="support-option-icon">✉</div>
                  <div className="support-option-text">
                    <h3>Email Support</h3>
                    <p>Send us an email and we'll get back to you.</p>
                  </div>
                  <span className="support-option-arrow">›</span>
                </a>

                <a href="tel:+919876543210" className="support-option-card">
                  <div className="support-option-icon">☎</div>
                  <div className="support-option-text">
                    <h3>Call Us</h3>
                    <p>
                      +91 98765 43210
                      <br />
                      (9 AM – 9 PM)
                    </p>
                  </div>
                  <span className="support-option-arrow">›</span>
                </a>

                <a href="#support-faqs" className="support-option-card">
                  <div className="support-option-icon faq-icon">FAQ</div>
                  <div className="support-option-text">
                    <h3>FAQs</h3>
                    <p>Find answers to common questions.</p>
                  </div>
                  <span className="support-option-arrow">›</span>
                </a>
              </div>
            </section>

            {/* FAQs */}
            <section
              className="support-panel support-faq-panel"
              id="support-faqs"
            >
              <div className="support-faq-header">
                <h2 className="support-section-heading">
                  Frequently Asked Questions
                </h2>
                <a href="#support-faqs">View All →</a>
              </div>

              <div className="support-faq-list">
                {faqs.map((faq, index) => (
                  <div className="support-faq-item" key={index}>
                    <button
                      className="support-faq-question"
                      onClick={() =>
                        setActiveFaq(activeFaq === index ? null : index)
                      }
                      aria-expanded={activeFaq === index}
                    >
                      <span className="faq-plus">
                        {activeFaq === index ? "−" : "+"}
                      </span>
                      <strong>{faq.question}</strong>
                    </button>

                    {activeFaq === index && (
                      <p className="support-faq-answer">{faq.answer}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="support-right-column">
            <section className="support-panel support-message-panel">
              <h2 className="support-section-heading">Send a Message</h2>

              {submitted && (
                <div className="support-success-message">
                  Your message has been submitted successfully!
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <label htmlFor="support-subject">Subject *</label>

                <select
                  id="support-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                >
                  <option value="">Select a subject</option>
                  <option value="Booking Issue">Booking Issue</option>
                  <option value="Payment Issue">Payment Issue</option>
                  <option value="Service Complaint">Service Complaint</option>
                  <option value="Account Issue">Account Issue</option>
                  <option value="Other">Other</option>
                </select>

                <label htmlFor="support-message">Your Message *</label>

                <textarea
                  id="support-message"
                  placeholder="Type your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows="4"
                />

                <div className="support-form-bottom">
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="support-file"
                      className="support-file-input"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />

                    <label
                      htmlFor="support-file"
                      className="support-attach-button"
                    >
                      ♧ &nbsp; Attach File
                    </label>

                    {file && (
                      <span className="support-file-name">{file.name}</span>
                    )}
                  </div>

                  <button type="submit" className="support-send-button">
                    ➤ &nbsp; Send Message
                  </button>
                </div>
              </form>
            </section>

            {/* Help Banner */}
            <section className="support-help-banner">
              <div className="support-help-icon">✓</div>

              <div className="support-help-content">
                <h2>Need more help?</h2>
                <p>
                  Our support team is always ready
                  <br />
                  to assist you.
                </p>

                <a href="tel:+919876543210" className="support-contact-button">
                  ☎ &nbsp; Contact Support
                </a>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default CustomerSupport;
