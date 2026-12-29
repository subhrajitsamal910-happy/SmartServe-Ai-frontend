import { useState } from "react";

import {
  formatCurrency,
  formatIndiaDate,
} from "../utils/format";

import {
  downloadReceipt,
  pageSize,
  statuses,
  timeLabel,
} from "../utils/payments";

import CustomerAvatar from "./CustomerAvatar";

import Icon from "./Icon";

import { DateRangeDialog } from "./PaymentDialogs";

import { PaymentMark } from "./PaymentSummary";

import c from "../styles/AdminPayments.module.css";

// =====================================================
// 1. PAYMENT METHOD COMPONENT
// =====================================================

function PaymentMethod({ method }) {
  // UPI Payment Method

  if (method === "UPI") {
    return (
      <span className={c.upi}>
        UPI
      </span>
    );
  }

  // Card, Wallet and Net Banking

  return (
    <span className={c.method}>
      <Icon
        name={
          method === "Wallet"
            ? "wallet"
            : "grid"
        }
        size={16}
      />

      {method}
    </span>
  );
}

// =====================================================
// 2. PAYMENT ACTION BUTTONS
// =====================================================

function PaymentActions({
  row,
  onOpen,
}) {
  const paid = row.status === "Success";

  const label = paid
    ? "Download receipt"
    : row.status === "Pending"
      ? "Check status"
      : "Retry payment";

  return (
    <div className={c.actions}>

      {/* View Transaction Button */}

      <button
        type="button"
        title="View details"
        aria-label={`View ${row.id}`}
        onClick={() => onOpen(row.id)}
      >
        <Icon
          name="eye"
          size={17}
        />
      </button>

      {/* Download, Check or Retry Button */}

      <button
        type="button"
        data-status={row.status}
        title={label}
        aria-label={`${label} ${row.id}`}
        onClick={() =>
          paid
            ? downloadReceipt(row)
            : onOpen(row.id, row.status)
        }
      >
        {paid ? (
          <Icon
            name="download"
            size={17}
          />
        ) : (
          <span aria-hidden="true">
            ↻
          </span>
        )}
      </button>

    </div>
  );
}

// =====================================================
// 3. REUSABLE DROPDOWN FILTER COMPONENT
// =====================================================

function Picker({
  label,
  value,
  options,
  onSelect,
}) {
  return (
    <div className={c.picker}>

      <select
        value={value}
        onChange={(event) =>
          onSelect(event.target.value)
        }
        aria-label={label}
      >
        {/* Default Option */}

        <option value="">
          {label}
        </option>

        {/* Dynamic Dropdown Options */}

        {options.map((key) => (
          <option
            key={key}
            value={key}
          >
            {key}
          </option>
        ))}
      </select>

      {/* Dropdown Arrow Icon */}

      <Icon
        name="chevron"
        size={14}
      />

    </div>
  );
}

// =====================================================
// 4. MAIN PAYMENT TABLE COMPONENT
// =====================================================

export default function PaymentTable({
  rows,
  methods,
  query,
  onOpen,
}) {
  // Access current filters

  const {
    filters,
    clear,
    update,
  } = query;

  // Date range popup visibility

  const [dates, setDates] = useState(false);

  // ===================================================
  // 5. PAGINATION CALCULATIONS
  // ===================================================

  // Total number of pages

  const pages = Math.max(
    1,
    Math.ceil(rows.length / pageSize)
  );

  // Current page number

  const page = Math.min(
    query.page,
    pages
  );

  // Starting index

  const start = (page - 1) * pageSize;

  // First visible pagination button

  const first = Math.max(
    1,
    Math.min(page - 2, pages - 4)
  );

  // Generate maximum five pagination buttons

  const buttons = Array.from(
    {
      length: Math.min(5, pages),
    },
    (_, i) => first + i
  );

  // Display six payment records per page

  const visible = rows.slice(
    start,
    start + pageSize
  );

  // ===================================================
  // 6. DATE RANGE AND FILTER CALCULATIONS
  // ===================================================

  const hasRange =
    filters.from || filters.to;

  const range = [
    filters.from,
    filters.to,
  ]
    .map((value) =>
      value
        ? formatIndiaDate(value)
        : "Any"
    )
    .join(" – ");

  // Check whether any filter is active

  const filtered = Object.values(
    filters
  ).some(Boolean);

  // Navigate to selected page

  const go = (number) => {
    update({
      page: number === 1 ? null : number,
    });
  };

  // ===================================================
  // 7. PAYMENT LIST INTERFACE
  // ===================================================

  return (
    <section
      className={c.list}
      aria-label="Payments List"
    >

      {/* ============================================= */}
      {/* PAYMENT TABLE HEADER */}
      {/* ============================================= */}

      <div className={c.toolbar}>

        {/* Table Heading */}

        <h2>
          <Icon
            name="list"
            size={22}
          />

          Payments List
        </h2>

        {/* Filter Controls */}

        <div className={c.filters}>

          {/* Status Filter */}

          <Picker
            label="All Status"
            value={filters.status}
            options={statuses}
            onSelect={(status) =>
              update({ status })
            }
          />

          {/* Payment Method Filter */}

          <Picker
            label="All Payment Methods"
            value={filters.method}
            options={methods}
            onSelect={(method) =>
              update({ method })
            }
          />

          {/* Date Range Button */}

          <button
            type="button"
            className={c.range}
            onClick={() => setDates(true)}
          >

            <Icon
              name="calendar"
              size={16}
            />

            {hasRange
              ? "Edit dates"
              : "Select Date Range"}

            <Icon
              name="chevron"
              size={14}
            />

          </button>

        </div>
      </div>

      {/* ============================================= */}
      {/* 8. ACTIVE FILTER INFORMATION */}
      {/* ============================================= */}

      {filtered && (
        <div className={c.applied}>

          <span>
            {hasRange
              ? range
              : "Filters active"}
          </span>

          <button
            type="button"
            onClick={clear}
          >
            Clear all
          </button>

        </div>
      )}

      {/* ============================================= */}
      {/* 9. DATE RANGE POPUP */}
      {/* ============================================= */}

      {dates && (
        <DateRangeDialog
          filters={filters}

          onClose={() =>
            setDates(false)
          }

          onApply={(value) => {
            update(value);

            setDates(false);
          }}
        />
      )}

      {/* ============================================= */}
      {/* 10. PAYMENT TRANSACTIONS TABLE */}
      {/* ============================================= */}

      <div className={c.scroll}>

        <table aria-label="Payments">

          {/* Table Column Headings */}

          <thead>
            <tr>
              {[
                "#",
                "Transaction ID",
                "User",
                "Service",
                "Amount",
                "Payment Method",
                "Status",
                "Date & Time",
                "Actions",
              ].map((title) => (
                <th
                  scope="col"
                  key={title}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>

          {/* Table Body */}

          <tbody>

            {visible.map((r, i) => (

              <tr key={r.id}>

                {/* Column 1 - Serial Number */}

                <td>
                  {start + i + 1}
                </td>

                {/* Column 2 - Transaction ID */}

                <td>
                  <button
                    type="button"
                    className={c.id}
                    onClick={() =>
                      onOpen(r.id)
                    }
                  >
                    {r.id}
                  </button>
                </td>

                {/* Column 3 - Customer Information */}

                <td>
                  <div className={c.user}>

                    <CustomerAvatar
                      complaint={{
                        portrait: r.portrait,
                        customerName: r.customer,
                      }}
                    />

                    {r.customer}

                  </div>
                </td>

                {/* Column 4 - Service Name */}

                <td data-label="Service">
                  {r.service}
                </td>

                {/* Column 5 - Payment Amount */}

                <td data-label="Amount">
                  {formatCurrency(r.amount)}
                </td>

                {/* Column 6 - Payment Method */}

                <td data-label="Method">

                  <PaymentMethod
                    method={r.method}
                  />

                </td>

                {/* Column 7 - Payment Status */}

                <td>

                  <span
                    className={c.tag}
                    data-tone={r.status}
                  >

                    <PaymentMark
                      status={r.status}
                    />

                    {r.status}

                  </span>

                </td>

                {/* Column 8 - Transaction Date and Time */}

                <td data-label="Date & Time">

                  <span>
                    {formatIndiaDate(r.date)}
                  </span>

                  {" "}

                  <span>
                    {timeLabel(r)}
                  </span>

                </td>

                {/* Column 9 - Action Buttons */}

                <td>

                  <PaymentActions
                    row={r}
                    onOpen={onOpen}
                  />

                </td>

              </tr>

            ))}

          </tbody>
        </table>

      </div>

      {/* ============================================= */}
      {/* 11. EMPTY SEARCH RESULT */}
      {/* ============================================= */}

      {!rows.length ? (

        <div
          className={c.empty}
          role="status"
        >

          No payments match your filters.

          {" "}

          <button
            type="button"
            onClick={clear}
          >
            Reset filters
          </button>

        </div>

      ) : (

        // ============================================
        // 12. PAYMENT TABLE FOOTER
        // ============================================

        <footer className={c.footer}>

          {/* Payment Count Information */}

          <span role="status">

            Showing {start + 1} to{" "}

            {start + visible.length} of{" "}

            {rows.length}{" "}

            {rows.length === 1
              ? "payment"
              : "payments"}

          </span>

          {/* Pagination Navigation */}

          <nav aria-label="Payment pages">

            {/* Previous Page Button */}

            <button
              type="button"
              disabled={page === 1}
              aria-label="Previous page"
              onClick={() =>
                go(page - 1)
              }
            >
              «
            </button>

            {/* Dynamic Page Number Buttons */}

            {buttons.map((n) => (

              <button
                type="button"
                key={n}
                aria-label={`Page ${n}`}
                aria-current={
                  page === n
                    ? "page"
                    : undefined
                }
                onClick={() => go(n)}
              >
                {n}
              </button>

            ))}

            {/* Next Page Button */}

            <button
              type="button"
              disabled={page === pages}
              aria-label="Next page"
              onClick={() =>
                go(page + 1)
              }
            >
              »
            </button>

          </nav>

        </footer>

      )}

    </section>
  );
}