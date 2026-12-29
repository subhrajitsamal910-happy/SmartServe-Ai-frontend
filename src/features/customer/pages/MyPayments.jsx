import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/MyPayments.css";
import logo from "../../../assets/images/smart-serve-logo.png";
import ThemeToggle from "../../../theme/ThemeToggle";
const initialPayments = [
  {
    id: "PAY123456",
    bookingId: "BSV001",
    amount: 800,
    method: "UPI",
    status: "Success",
    date: "Dec 28, 2026",
    time: "10:45 AM",
  },
  {
    id: "PAY123457",
    bookingId: "BSV002",
    amount: 1200,
    method: "Card",
    status: "Success",
    date: "Dec 26, 2026",
    time: "03:20 PM",
  },
  {
    id: "PAY123458",
    bookingId: "BSV003",
    amount: 700,
    method: "Wallet",
    status: "Pending",
    date: "Dec 24, 2026",
    time: "11:30 AM",
  },
  {
    id: "PAY123459",
    bookingId: "BSV004",
    amount: 600,
    method: "UPI",
    status: "Success",
    date: "Dec 20, 2026",
    time: "05:15 PM",
  },
];

function MyPayments() {
  const [payments] = useState(initialPayments);
  const [filter, setFilter] = useState("Last 6 Months");

  const downloadInvoice = (payment) => {
    const invoice = `
SMART SERVE AI - PAYMENT INVOICE

Transaction ID: ${payment.id}
Booking ID: ${payment.bookingId}
Amount: ₹${payment.amount}
Payment Method: ${payment.method}
Status: ${payment.status}
Date: ${payment.date}
Time: ${payment.time}

Thank you for using Smart Serve AI!
    `;

    const blob = new Blob([invoice], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Invoice-${payment.id}.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="payments-dashboard">
      <aside className="payments-sidebar">
        <div className="customer-sidebar-brand">
          <img
            src={logo}
            alt="Smart Serve AI Logo"
            className="customer-brand-logo"
          />
        </div>

        <nav className="payments-nav">
          <Link to="/customer/dashboard" className="payments-nav-item">
            <span>⌂</span> Dashboard
          </Link>

          <Link to="/customer/bookings" className="payments-nav-item">
            <span>▣</span> My Bookings
          </Link>

          <Link to="/customer/payments" className="payments-nav-item active">
            <span>▰</span> My Payments
          </Link>

          <Link to="/customer/complaints" className="payments-nav-item">
            <span>☑</span> My Complaints
          </Link>

          <Link to="/customer/profile" className="payments-nav-item">
            <span>⚙</span> Profile Settings
          </Link>

          <Link to="/customer/notifications" className="payments-nav-item">
            <span>♟</span> Notifications
            <span className="notification-count">3</span>
          </Link>

          <Link to="/customer/support" className="payments-nav-item">
            <span>?</span> Help & Support
          </Link>

          <Link to="/login" className="payments-nav-item logout-item">
            <span>⇥</span> Logout
          </Link>
        </nav>
      </aside>

      <main className="payments-main">
        <header className="payments-topbar">
          <div className="payments-search">
            <span>⌕</span>
            <input type="text" placeholder="Search services..." />
          </div>

          <div className="payments-user">
            <ThemeToggle />
            <button className="payments-bell" type="button">
              ♟ <span>3</span>
            </button>
            <div className="payments-avatar">👨🏻</div>
            <div className="payments-user-name">
              <strong>Amit Sharma</strong>
              <small>Customer</small>
            </div>
            <span>⌄</span>
          </div>
        </header>

        <section className="payments-banner">
          <div className="banner-wallet">▰</div>
          <div className="banner-title">
            <h1>My Payments</h1>
            <p>View your payment history and invoices</p>
          </div>
          <div className="banner-message">
            <h2>
              Secure Payments,
              <br />
              Peace of Mind!
            </h2>
            <span>🛡️</span>
          </div>
        </section>

        <section className="payment-summary">
          <div className="summary-card">
            <div className="summary-icon purple">▰</div>
            <div>
              <p>Total Spent</p>
              <h2>₹8,750</h2>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon green">✓</div>
            <div>
              <p>Successful</p>
              <h2>₹8,000</h2>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon orange">◷</div>
            <div>
              <p>Pending</p>
              <h2>₹750</h2>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon red">×</div>
            <div>
              <p>Failed</p>
              <h2>₹0</h2>
            </div>
          </div>
        </section>

        <section className="transactions-panel">
          <div className="transactions-heading">
            <h2>
              <span>▤</span> Payment Transactions
            </h2>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter payment transactions"
            >
              <option>Last 6 Months</option>
              <option>Last 30 Days</option>
              <option>Last 3 Months</option>
              <option>All Time</option>
            </select>
          </div>

          <div className="transactions-table-wrapper">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Transaction ID</th>
                  <th>Booking ID</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Status</th>
                  <th>Date & Time</th>
                  <th>Invoice</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment, index) => (
                  <tr key={payment.id}>
                    <td>{index + 1}</td>
                    <td>{payment.id}</td>
                    <td>{payment.bookingId}</td>
                    <td>₹{payment.amount.toLocaleString("en-IN")}</td>
                    <td>{payment.method}</td>
                    <td>
                      <span
                        className={`payment-status ${payment.status.toLowerCase()}`}
                      >
                        {payment.status === "Success" ? "✓" : "●"}{" "}
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      {payment.date}
                      <br />
                      {payment.time}
                    </td>
                    <td>
                      <button
                        className="invoice-button"
                        type="button"
                        title="Download invoice"
                        onClick={() => downloadInvoice(payment)}
                      >
                        ⇩
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="payment-bottom">
          <div className="payment-info-card">
            <h2>
              <span>ⓘ</span> Payment Information
            </h2>
            <p>🟢 All payments are securely processed via Razorpay.</p>
            <p>🟢 You will receive an invoice for each successful payment.</p>
            <p>🟢 For any payment issues, please contact support.</p>
          </div>

          <div className="payment-security-card">
            <div className="security-illustration">💳 🛡️</div>
            <div>
              <h2>
                Safe & Secure
                <br />
                Transactions
              </h2>
              <p>Your trust is our priority</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default MyPayments;
