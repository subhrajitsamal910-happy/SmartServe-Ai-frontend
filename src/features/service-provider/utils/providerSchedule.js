// Dates are local calendar days ("2025-12-29") and times are local "HH:MM".
// Day arithmetic uses UTC only as a neutral calendar, so no time zone can shift a day.

const DAY = 86_400_000;
const toTime = (day) => Date.parse(`${day}T00:00:00Z`);
const toDay = (time) => new Date(time).toISOString().slice(0, 10);
const format = (options) => {
  const formatter = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
  return (day) => formatter.format(toTime(day));
};

/** Returns the day when it is a real date, otherwise null. */
export function parseDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return null;
  const time = toTime(value);
  return Number.isNaN(time) || toDay(time) !== value ? null : value;
}

export const addDays = (day, count) => toDay(toTime(day) + count * DAY);

/** The seven days, Monday to Sunday, of the week that contains `day`. */
export function weekOf(day) {
  const sinceMonday = (new Date(toTime(day)).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => addDays(day, index - sinceMonday));
}

export const weekdayName = format({ weekday: "long" });
export const shortDate = format({ month: "short", day: "2-digit" });
export const fullDate = format({ weekday: "long", month: "long", day: "numeric", year: "numeric" });
export const monthName = format({ month: "long", year: "numeric" });
export const longDate = format({ weekday: "short", month: "short", day: "2-digit", year: "numeric" });

/** The provider's current day. The demo account has a fixed clock. */
export const currentDay = ({ clock, timeZone }) =>
  clock ?? new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export function formatTime(time, hours = "12") {
  if (hours === "24") return time;
  const [hour, minute] = time.split(":");
  return `${String(Number(hour) % 12 || 12).padStart(2, "0")}:${minute} ${Number(hour) < 12 ? "AM" : "PM"}`;
}

export const formatSlot = ({ start, end }, hours) => `${formatTime(start, hours)} – ${formatTime(end, hours)}`;

const rupees = (digits) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: digits, maximumFractionDigits: digits });
const wholeRupees = rupees(0);
const exactRupees = rupees(2);
/** Rupees, with paise only when there are some. */
export const formatMoney = (value) => (Number.isInteger(value) ? wholeRupees : exactRupees).format(value);
export const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/* ---------- Validation ---------- */

export const cleanText = (value) => value.trim().replace(/\s+/g, " ");
export const sameName = (a, b) => cleanText(a).toLowerCase() === cleanText(b).toLowerCase();
export const overlaps = (a, b) => a.start < b.end && b.start < a.end;
export const sortSlots = (slots) => [...slots].sort((a, b) => a.start.localeCompare(b.start));

/** Problem with the hours of one service on one day, or "". Adjacent slots are fine. */
export function slotProblem(slots) {
  if (slots.length === 0) return "Add at least one time slot.";
  if (slots.some(({ start, end }) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(end))) {
    return "Enter a start and an end time.";
  }
  if (slots.some(({ start, end }) => end <= start)) return "The end time must be after the start time.";
  const sorted = sortSlots(slots);
  if (sorted.some((slot, index) => index > 0 && overlaps(sorted[index - 1], slot))) return "These time slots overlap.";
  return "";
}

/* ---------- Bookings ---------- */

export const isUpcoming = (booking, today) =>
  booking.date >= today && (booking.status === "Confirmed" || booking.status === "Pending");

const covers = (day, booking) =>
  (day?.[booking.serviceId]?.slots ?? []).some((slot) => slot.start <= booking.start && slot.end >= booking.end);

/** Confirmed appointments that the old hours include and the new hours do not. */
export const lostBookings = (bookings, today, date, before, after) =>
  bookings.filter(
    (booking) =>
      booking.date === date && date >= today && booking.status === "Confirmed" && covers(before, booking) && !covers(after, booking),
  );

export function matchesBooking(booking, query) {
  const text = `${booking.id} ${booking.customer} ${booking.serviceName} ${booking.location}`.toLowerCase();
  const words = query.toLowerCase().replaceAll("#", "").split(/\s+/).filter(Boolean);
  return words.every((word) => text.includes(word));
}

/** Finished work that the customer has not paid yet. Bookings without a payment record are paid. */
export const isAwaitingPayment = (booking) => booking.status === "Completed" && booking.payment === "Pending";

/** What a booking earned, in paise: only paid, completed work counts, less any refund. */
export const creditedPaise = (booking) =>
  booking.status === "Completed" && !isAwaitingPayment(booking) ? Math.round(((booking.amount || 0) - (booking.refund || 0)) * 100) : 0;

export const creditedAmount = (bookings) => bookings.reduce((total, booking) => total + creditedPaise(booking), 0) / 100;

/* ---------- Days ---------- */

export const dayOf = (state, date) => state.schedule[date] ?? {};

/** Text that changes whenever a day changes, whatever the order of its services. */
export const dayKey = (day = {}) => JSON.stringify(Object.keys(day).sort().map((id) => [id, day[id].status, day[id].slots]));

/** Scheduled services of a day in order of their first hour. */
export function dayRows(state, date) {
  const day = dayOf(state, date);
  return state.services
    .filter((service) => day[service.id])
    .map((service) => ({ service, ...day[service.id] }))
    .sort((a, b) => a.slots[0].start.localeCompare(b.slots[0].start));
}

export function daySummary(state, date) {
  const rows = dayRows(state, date);
  const bookings = state.bookings.filter((booking) => booking.date === date && booking.status !== "Cancelled");
  return {
    rows,
    total: rows.length,
    active: rows.filter((row) => row.status === "available").length,
    bookings: bookings.length,
    earnings: creditedAmount(bookings),
  };
}

/** Status pill and message of a day. */
export function dayState({ total, active }, dayName) {
  if (total === 0) return { tone: "none", label: "No schedule", message: `No services are scheduled for ${dayName}.` };
  if (active === 0) return { tone: "paused", label: "All paused", message: `All services are paused for ${dayName}.` };
  if (active < total) return { tone: "paused", label: "Partly paused", message: `${active} of ${total} services available for ${dayName}.` };
  return { tone: "active", label: "Active", message: `All services are active for ${dayName}!` };
}
