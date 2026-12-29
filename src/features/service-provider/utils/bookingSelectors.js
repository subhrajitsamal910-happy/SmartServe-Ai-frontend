import { matchesBooking } from "./providerSchedule.js";

export const STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"];
export const PAGE_SIZE = 4;
const MAX_PAGE_BUTTONS = 5;

const ALIASES = { canceled: "Cancelled", accepted: "Confirmed", done: "Completed" };

/** The app's name of a status. Unknown ones are kept, and such bookings are read-only. */
export function normalizeStatus(value) {
  const text = String(value ?? "").trim();
  return STATUSES.find((status) => status.toLowerCase() === text.toLowerCase()) ?? ALIASES[text.toLowerCase()] ?? (text || "Unknown");
}

/* ---------- Allowed changes ---------- */

export const TRANSITIONS = {
  accept: { from: "Pending", to: "Confirmed" },
  reject: { from: "Pending", to: "Cancelled" },
  complete: { from: "Confirmed", to: "Completed" },
};
export const actionsFor = ({ status }) => Object.keys(TRANSITIONS).filter((action) => TRANSITIONS[action].from === status);

/* ---------- Lists ---------- */

export function statusCounts(bookings) {
  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const { status } of bookings) counts[status] = (counts[status] ?? 0) + 1;
  return counts;
}

/** Latest service first. A change of status never moves a row. */
export const sortBookings = (bookings) =>
  [...bookings].sort((a, b) => `${b.date} ${b.start}`.localeCompare(`${a.date} ${a.start}`) || b.id.localeCompare(a.id));

/** Bookings that meet every given condition. Both dates are included. */
export const filterBookings = (bookings, { query = "", service = "", status = "", from = "", to = "" }) =>
  bookings.filter(
    (booking) =>
      (!service || booking.serviceId === service) &&
      (!status || booking.status === status) &&
      (!from || booking.date >= from) &&
      (!to || booking.date <= to) &&
      matchesBooking(booking, query),
  );

/** Offered services, then services that only exist on past bookings. */
export function serviceOptions(services, bookings) {
  const names = new Map(services.map(({ id, name }) => [id, name]));
  for (const { serviceId, serviceName } of bookings) if (!names.has(serviceId)) names.set(serviceId, serviceName);
  return [...names].map(([id, name]) => ({ id, name }));
}

/** One page of a list. The page number is moved into the valid range. */
export function pageOf(list, wanted) {
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number.isInteger(wanted) ? wanted : 1), pages);
  const start = (page - 1) * PAGE_SIZE;
  const rows = list.slice(start, start + PAGE_SIZE);
  return { page, pages, rows, first: rows.length > 0 ? start + 1 : 0, last: start + rows.length, total: list.length };
}

/** At most five neighbouring page numbers around the current one. */
export function pageWindow(page, pages) {
  const length = Math.min(MAX_PAGE_BUTTONS, pages);
  const first = Math.min(Math.max(1, page - Math.floor(length / 2)), pages - length + 1);
  return Array.from({ length }, (_, index) => first + index);
}
