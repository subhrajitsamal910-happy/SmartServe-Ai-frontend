import {
  formatCurrency,
  formatIndiaDate,
  formatIndiaDateTime,
} from "./format";

import { matches } from "./entities";

// Available payment statuses

export const statuses = [
  "Success",
  "Pending",
  "Failed",
];

// Number of payments displayed per page

export const pageSize = 6;

// Format payment status labels

export const caption = (status) =>
  status === "Success" ? "Successful" : status;

// Format transaction time in Indian Standard Time

export const timeLabel = (row) =>
  formatIndiaDateTime(
    `${row.date}T${row.time}:00+05:30`
  ).split(" • ")[1];

// Calculate payment statistics dynamically

export function paymentTotals(rows) {
  const sums = {
    Total: 0,
    Success: 0,
    Pending: 0,
    Failed: 0,
  };

  for (const { amount, status } of rows) {
    sums.Total += amount;
    sums[status] += amount;
  }

  return sums;
}

// Search and filter payment transactions

export function selectPayments(
  rows,
  { q, method, status, from, to }
) {
  return rows.filter(
    (r) =>
      (!method || r.method === method) &&
      (!status || r.status === status) &&
      (!from || r.date >= from) &&
      (!to || r.date <= to) &&
      (!q ||
        matches(
          {
            id: r.id,

            name: r.customer,

            booking: r.bookingId,

            service: r.service,

            method: r.method,

            status: caption(r.status),

            amount: r.amount,

            price: formatCurrency(r.amount),

            date: r.date,

            displayDate: formatIndiaDate(r.date),
          },
          q
        ))
  );
}

// Generate payment receipt content

export function receiptText(r) {
  if (r.status !== "Success") {
    throw new Error(
      "Only successful payments have receipts."
    );
  }

  return [
    "Smart Serve AI — Demo payment receipt",

    "For demonstration only. No funds were transferred.",

    "",

    `Transaction ID: ${r.id}`,

    `Booking ID: ${r.bookingId}`,

    `Customer: ${r.customer}`,

    `Service: ${r.service}`,

    `Amount: ${formatCurrency(r.amount)}`,

    `Method: ${r.method}`,

    `Transaction: ${formatIndiaDate(r.date)} · ${timeLabel(r)} IST`,

    "Status: Success",

    ...(r.updatedAt
      ? [
          `Demo update: ${formatIndiaDateTime(
            r.updatedAt
          )} IST`,
        ]
      : []),
  ].join("\r\n");
}

// Download payment receipt as a text file

export function downloadReceipt(row) {
  const url = URL.createObjectURL(
    new Blob([receiptText(row)], {
      type: "text/plain;charset=utf-8",
    })
  );

  const link = document.createElement("a");

  link.href = url;

  link.download = `SmartServe-${row.id}-demo.txt`;

  document.body.append(link);

  link.click();

  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}