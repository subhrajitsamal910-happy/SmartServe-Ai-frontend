import { useState } from "react";

import { useDashboard } from "../hooks/useDashboard";

import {
  formatCurrency,
  formatIndiaDate,
  formatIndiaDateTime,
} from "../utils/format";

import {
  downloadReceipt,
  timeLabel,
} from "../utils/payments";

import Dialog from "./Dialog";

import s from "../styles/AdminDashboard.module.css";

import c from "../styles/AdminPayments.module.css";

// DATE RANGE DIALOG

export function DateRangeDialog({
  filters,
  onApply,
  onClose,
}) {
  const [from, setFrom] = useState(filters.from);

  const [to, setTo] = useState(filters.to);

  const invalid = from && to && from > to;

  return (
    <Dialog
      title="Select Date Range"
      icon="calendar"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className={s.secondaryButton}
            onClick={() =>
              onApply({ from: "", to: "" })
            }
          >
            Clear dates
          </button>

          <button
            type="submit"
            className={s.primaryButton}
            form="payment-range"
            disabled={!!invalid}
          >
            Apply dates
          </button>
        </>
      }
    >
      <form
        id="payment-range"
        className={c.dates}
        onSubmit={(event) => {
          event.preventDefault();

          if (!invalid) {
            onApply({ from, to });
          }
        }}
      >
        <label>
          From

          <input
            type="date"
            value={from}
            onChange={(event) =>
              setFrom(event.target.value)
            }
          />
        </label>

        <label>
          To

          <input
            type="date"
            value={to}
            onChange={(event) =>
              setTo(event.target.value)
            }
          />
        </label>

        {invalid ? (
          <p role="alert">
            End date must be on or after the start date.
          </p>
        ) : (
          <p>
            Both dates are inclusive. Leave either field
            blank for an open range.
          </p>
        )}
      </form>
    </Dialog>
  );
}

// PAYMENT DETAILS DIALOG

export function PaymentDialog({
  row,
  action,
  onClose,
}) {
  const { run, refresh } = useDashboard();

  const [confirmation, setConfirmation] =
    useState(action);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  // Missing payment record

  if (!row) {
    return (
      <Dialog
        title="Payment not found"
        onClose={onClose}
      >
        Check the transaction ID.
      </Dialog>
    );
  }

  // Payment status

  const paid = row.status === "Success";

  const failed = row.status === "Failed";

  const confirm =
    confirmation === row.status && !paid;

  const label = failed
    ? "Retry payment"
    : "Check status";

  // Transaction details

  const fields = [
    ["Transaction ID", row.id],

    ["Booking", row.bookingId],

    ["User", row.customer],

    ["Service", row.service],

    ["Payment method", row.method],

    ["Status", row.status],

    [
      "Date & time",
      `${formatIndiaDate(row.date)}, ${timeLabel(row)} IST`,
    ],

    ...(row.updatedAt
      ? [
          [
            "Updated",
            `${formatIndiaDateTime(row.updatedAt)} IST`,
          ],
        ]
      : []),
  ];

  // Handle payment simulation

  async function submit() {
    if (!confirm || busy) return;

    setBusy(true);
    setError("");

    try {
      await run(
        (service) =>
          service.simulatePayment(
            row.id,
            confirmation
          ),

        `${row.id} · Demo status changed to ${
          failed ? "Pending" : "Success"
        }.`
      );

      onClose();

    } catch (err) {
      setError(
        err.message ||
          "Unable to update payment status."
      );

      await refresh();

    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      title={
        confirm
          ? label
          : "Transaction Details"
      }
      icon="wallet"
      onClose={onClose}
      footer={
        <>
          {/* Cancel Button */}

          <button
            type="button"
            className={s.secondaryButton}
            onClick={onClose}
            disabled={busy}
          >
            {confirm ? "Cancel" : "Close"}
          </button>

          {/* Download or Retry Button */}

          {paid ? (
            <button
              type="button"
              className={s.primaryButton}
              onClick={() => downloadReceipt(row)}
            >
              Download receipt
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              className={s.primaryButton}
              onClick={
                confirm
                  ? submit
                  : () =>
                      setConfirmation(row.status)
              }
            >
              {busy
                ? "Processing..."
                : confirm
                  ? failed
                    ? "Simulate retry"
                    : "Simulate success"
                  : label}
            </button>
          )}
        </>
      }
    >
      <div className={c.detail}>

        {/* Payment Amount */}

        <strong>
          {formatCurrency(row.amount)}
        </strong>

        {/* Payment Information */}

        <dl>
          {fields.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {/* Confirmation Message */}

        <p>
          {confirm &&
            (failed
              ? "Retry changes this record to Pending. "
              : "Simulate confirmation and mark this payment as successful. ")}

          Demo only. No money will be transferred.
        </p>

        {/* Error Message */}

        {error && (
          <p role="alert">
            {error}
          </p>
        )}

      </div>
    </Dialog>
  );
}