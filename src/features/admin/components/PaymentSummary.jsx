

import {
  formatCurrency,
  formatIndiaDate,
} from "../utils/format";

import {
  caption,
  paymentTotals,
  statuses,
  timeLabel,
} from "../utils/payments";

import Icon from "./Icon";

import c from "../styles/AdminPayments.module.css";

// Payment status icons

const symbols = {
  Total: "wallet",
  Success: "check",
  Pending: "clock",
  Failed: "close",
};

// Previous demo payment amounts
// Used for calculating percentage changes

const previous = {
  Total: 729167,
  Success: 671610,
  Pending: 30476,
  Failed: 49029,
};

// =====================================================
// 1. PAYMENT MANAGEMENT BANNER
// =====================================================

export function PaymentBanner() {
  return (
    <section className={c.hero}>

      {/* Left Wallet Illustration */}

      <span
        className={c.wallet}
        aria-hidden="true"
      >
        <i />
      </span>

      {/* Banner Heading */}

      <div className={c.copy}>
        <h1>Payment Management</h1>

        <p>
          Track and manage all payment transactions
        </p>
      </div>

      {/* Banner Slogan */}

      <span className={c.slogan}>
        Secure Payments,
        <br />
        Trusted Platform!
      </span>

      {/* Right Payment Illustration */}

      <span className={c.art} aria-hidden="true"><i /></span>

    </section>
  );
}

// =====================================================
// 2. REUSABLE PAYMENT STATUS ICON
// =====================================================

export function PaymentMark({ status }) {
  return (
    <span
      className={c.mark}
      data-tone={status}
    >
      <Icon name={symbols[status]} />
    </span>
  );
}

// =====================================================
// 3. PAYMENT STATISTICS CARDS
// =====================================================

export function PaymentStats({
  rows,
  status,
  onFilter,
}) {
  // Calculate all payment totals

  const totals = paymentTotals(rows);

  return (
    <section
      className={c.stats}
      aria-label="All payments by status"
    >
      {["Total", ...statuses].map((key) => {

        // Calculate percentage change

        const change = Math.round(
          (totals[key] / previous[key] - 1) * 100
        );

        // Determine selected filter

        const filter =
          key === "Total" ? "" : key;

        return (
          <button
            type="button"
            className={c.stat}
            key={key}
            aria-pressed={filter === status}
            title={
              filter
                ? `Filter by ${caption(key)}`
                : "Show all payments and clear filters"
            }
            onClick={() =>
              onFilter(
                status === filter ? "" : filter,
                !filter
              )
            }
          >

            {/* Statistics Icon */}

            <PaymentMark status={key} />

            {/* Statistics Information */}

            <span className={c.statText}>

              {/* Card Title */}

              <span>
                {caption(key)} Payments
              </span>

              {/* Payment Amount */}

              <strong>
                {formatCurrency(totals[key])}
              </strong>

              {/* Percentage Indicator */}

              <small
                data-warn={
                  key === "Failed" ||
                  key === "Pending"
                }
                title={`Demo comparison amount ${formatCurrency(
                  previous[key]
                )}`}
              >
                {change >= 0 ? "â†‘ +" : "â†“ "}
                {change}%
              </small>

            </span>

          </button>
        );
      })}
    </section>
  );
}

// =====================================================
// 4. COMPACT INDIAN CURRENCY FORMAT
// =====================================================

function compact(value) {
  if (value >= 100000) {
    return `â‚¹${Number(
      (value / 100000).toFixed(2)
    )}L`;
  }

  return formatCurrency(value);
}

// =====================================================
// 5. PAYMENT OVERVIEW DOUGHNUT CHART
// =====================================================

export function PaymentOverview({
  rows,
  onSelect,
}) {
  // Calculate payment totals

  const totals = paymentTotals(rows);

  // Calculate percentage contribution

  const share = (key) =>
    totals.Total
      ? (totals[key] * 100) / totals.Total
      : 0;

  // Calculate chart segments

  const a = share("Success");

  const b = a + share("Pending");

  return (
    <section className={c.panel}>

      {/* Section Heading */}

      <h2>
        <Icon name="chart" />
        Payment Overview
      </h2>

      <div className={c.overview}>

        {/* Dynamic Doughnut Chart */}

        <div
          className={c.ring}
          style={{
            background: totals.Total
              ? `conic-gradient(
                  #19a67e 0 ${a}%,
                  #ffb342 ${a}% ${b}%,
                  #f34371 ${b}% 100%
                )`
              : "var(--border)",
          }}
        >

          {/* Chart Center Amount */}

          <div
            title={formatCurrency(totals.Total)}
          >
            <b>
              {compact(totals.Total)}
            </b>

            Total
          </div>

        </div>

        {/* Interactive Chart Legends */}

        <div className={c.legend}>

          {statuses.map((key) => (
            <button
              type="button"
              key={key}
              onClick={() => onSelect(key)}
              data-tone={key}
              title={`Filter by ${caption(
                key
              )} Â· ${formatCurrency(
                totals[key]
              )}`}
            >

              {/* Status Name */}

              {caption(key)}

              {/* Status Percentage */}

              <span>
                {share(key).toFixed(1)}%
              </span>

            </button>
          ))}

        </div>

      </div>

    </section>
  );
}

// =====================================================
// 6. RECENT TRANSACTIONS LIST
// =====================================================

export function TransactionList({
  rows,
  onOpen,
}) {
  return (
    <div className={c.events}>

      {rows.map((r) => (
        <button
          type="button"
          key={r.id}
          onClick={() => onOpen(r.id)}
          title={r.id}
        >

          {/* Transaction Status Icon */}

          <PaymentMark status={r.status} />

          {/* Transaction Information */}

          <span>

            {/* Amount and Customer Name */}

            <strong>
              {formatCurrency(r.amount)}
              {" â€“ "}
              {r.customer}
            </strong>

            {/* Service and Payment Status */}

            <span>
              {r.service} Â· {r.status}
            </span>

            {/* Transaction Date and Time */}

            <small>
              {formatIndiaDate(r.date).slice(0, 6)},
              {" "}
              {timeLabel(r)}
            </small>

          </span>

        </button>
      ))}

      {/* Empty Transaction State */}

      {!rows.length && (
        <p>No matching transactions.</p>
      )}

    </div>
  );
}