import { formatCurrency, formatDate, formatNumber } from "./format.js";
import { providerServices, serviceSummary } from "./providers.js";

// How each record type is listed, searched and shown in detail.
export const ENTITIES = {
  customers: {
    title: "Customer Management",
    singular: "Customer",
    icon: "users",
    stat: "customers",
    name: (r) => r.name,
    summary: (r) => `${r.id} · ${r.city}`,
    value: (r) => `${r.bookings} bookings`,
    fields: (r) => [
      ["Email", r.email],
      ["Mobile", r.mobile],
      ["City", r.city],
      ["Bookings", formatNumber(r.bookings)],
    ],
  },
  providers: {
    title: "Provider Management",
    singular: "Provider",
    icon: "provider",
    stat: "providers",
    name: (r) => r.name,
    summary: (r) => `${r.id} · ${serviceSummary(r)} · ${r.city}`,
    value: () => "",
    fields: (r) => [
      ["Email", r.email],
      ["Mobile", r.mobile],
      ["Category", r.category],
      [providerServices(r).length === 1 ? "Service" : "Services", serviceSummary(r)],
      ["Experience", `${r.experience} ${Number(r.experience) === 1 ? "year" : "years"}`],
      ["City", r.city],
      ["Address", r.address],
    ],
  },
  services: {
    title: "Service Management",
    singular: "Service",
    icon: "wrench",
    name: (r) => r.name,
    summary: (r) => `${r.category} · from ${formatCurrency(r.price)}`,
    value: (r) => `${formatNumber(r.bookings)} bookings`,
    fields: (r) => [
      ["Category", r.category],
      ["Total bookings", formatNumber(r.bookings)],
      ["Base price", formatCurrency(r.price)],
      ["Estimated duration", r.duration],
      ["Description", r.description],
    ],
  },
  bookings: {
    title: "Booking Management",
    singular: "Booking",
    icon: "calendar",
    stat: "bookings",
    name: (r) => `#${r.id}`,
    summary: (r) => `${r.service} · ${r.customer}`,
    value: (r) => formatCurrency(r.amount),
    fields: (r) => [
      ["Customer", r.customer],
      ["Service", r.service],
      ["Provider", r.provider],
      ["Date", formatDate(r.date)],
      ["Amount", formatCurrency(r.amount)],
    ],
  },
  payments: {
    title: "Payment Management",
    singular: "Payment",
    icon: "wallet",
    stat: "revenue",
    name: (r) => r.customer,
    summary: (r) => `${r.id} · ${r.method} · ${formatDate(r.date)}`,
    value: (r) => formatCurrency(r.amount),
    fields: (r) => [
      ["Customer", r.customer],
      ["Amount", formatCurrency(r.amount)],
      ["Booking", `#${r.bookingId}`],
      ["Method", r.method],
      ["Date", formatDate(r.date)],
    ],
  },
};

const STATUS_TONES = {
  Active: "green",
  Verified: "green",
  Completed: "green",
  Received: "green",
  Success: "green",
  Failed: "red",
  Resolved: "green",
  Confirmed: "blue",
  "In Progress": "blue",
  Pending: "orange",
  Open: "red",
  Rejected: "red",
  Suspended: "red",
  Cancelled: "red",
  Inactive: "red",
};

export const statusTone = (status) => STATUS_TONES[status] ?? "purple";

/** Case-insensitive match of every typed word against any field of a record. */
export function matches(record, query) {
  const text = Object.values(record).join(" ").toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every((word) => text.includes(word));
}
