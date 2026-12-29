// Earnings of the provider's bookings, grouped by the day of the service.
// Amounts are integer paise. `creditedPaise` decides what counts as earned.
import { addDays, creditedPaise, fullDate, isAwaitingPayment, longDate, parseDay, weekOf } from "./providerSchedule.js";

export const RANGES = [
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "last-month", label: "Last Month" },
  { id: "custom", label: "Custom Range" },
];
const MAX_DAYS = 366;

/* ---------- Periods (both ends included) ---------- */

const monthStart = (day) => `${day.slice(0, 7)}-01`;

/** Calendar month and week so far, each with the same elapsed days of the one before. */
export function periodsOf(today) {
  const month = { from: monthStart(today), to: today };
  const lastMonthEnd = addDays(month.from, -1);
  const lastMonth = { from: monthStart(lastMonthEnd), to: lastMonthEnd };
  const sameDay = `${lastMonthEnd.slice(0, 8)}${today.slice(8)}`;
  const week = { from: weekOf(today)[0], to: today };
  return {
    month,
    lastMonth,
    monthBefore: { from: lastMonth.from, to: sameDay < lastMonthEnd ? sameDay : lastMonthEnd },
    week,
    weekBefore: { from: addDays(week.from, -7), to: addDays(today, -7) },
  };
}

/** Problem with a custom range, or "". */
export function rangeProblem(from, to, today) {
  if (!parseDay(from) || !parseDay(to)) return "Choose a start and an end date.";
  if (from > to) return "The start date must not be after the end date.";
  if (to > today) return `Earnings are available up to ${longDate(today)}.`;
  if (from < addDays(to, 1 - MAX_DAYS)) return `Choose at most ${MAX_DAYS} days.`;
  return "";
}

/** The range in the address. Anything unusable falls back to the last 7 days. */
export function resolveRange({ id, from, to }, today) {
  const { month, lastMonth, week } = periodsOf(today);
  const bounds = {
    "30d": { from: addDays(today, -29), to: today },
    week,
    month,
    "last-month": lastMonth,
    custom: rangeProblem(from, to, today) ? null : { from, to },
  }[id];
  const { id: known, label } = RANGES.find((item) => bounds && item.id === id) ?? RANGES[0];
  return { id: known, label, ...(bounds ?? { from: addDays(today, -6), to: today }) };
}

/* ---------- Amounts ---------- */

export const uniqueBookings = (bookings) => [...new Map(bookings.map((booking) => [booking.id, booking])).values()];
export const pendingPaise = (booking) => (isAwaitingPayment(booking) ? Math.round((booking.amount || 0) * 100) : 0);
export const inPeriod = (bookings, { from, to }) => bookings.filter(({ date }) => date >= from && date <= to);

export function totalsOf(bookings) {
  const totals = { total: bookings.length, completed: 0, cancelled: 0, credited: 0, pending: 0 };
  for (const booking of bookings) {
    if (booking.status === "Completed") totals.completed += 1;
    if (booking.status === "Cancelled") totals.cancelled += 1;
    totals.credited += creditedPaise(booking);
    totals.pending += pendingPaise(booking);
  }
  return totals;
}

export function dayEarnings(bookings, date) {
  const list = bookings.filter((booking) => booking.date === date);
  return { date, ...totalsOf(list), bookings: list };
}

/** Every day of the period, oldest first, including days without bookings. */
export function dailyEarnings(bookings, { from, to }) {
  const groups = new Map();
  for (const booking of bookings) groups.set(booking.date, [...(groups.get(booking.date) ?? []), booking]);
  const days = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const list = groups.get(date) ?? [];
    days.push({ date, ...totalsOf(list), bookings: list });
  }
  return days;
}

/** Change in percent, or null when there is nothing meaningful to compare with. */
export const growth = (current, previous) => (previous > 0 ? ((current - previous) / previous) * 100 : null);

/** Lifetime, month and week figures up to today. */
export function earningsSummary(bookings, today) {
  const periods = periodsOf(today);
  const history = bookings.filter((booking) => booking.date <= today);
  const totals = (period) => totalsOf(inPeriod(history, period));
  const month = totals(periods.month);
  const week = totals(periods.week);
  return {
    history,
    lifetime: totalsOf(history),
    month: { ...periods.month, ...month, growth: growth(month.credited, totals(periods.monthBefore).credited) },
    week: { ...periods.week, ...week, growth: growth(week.credited, totals(periods.weekBefore).credited) },
  };
}

/** Months with bookings, newest first. */
export function monthlyTotals(bookings) {
  const months = [...new Set(bookings.map(({ date }) => date.slice(0, 7)))].sort().reverse();
  return months.map((month) => ({ month, ...totalsOf(bookings.filter(({ date }) => date.startsWith(month))) }));
}

/** Mean of all reviews; each service's average is weighted by its number of reviews. */
export function averageRating(services) {
  const rated = services.filter(({ rating, reviews }) => rating !== null && reviews > 0);
  const reviews = rated.reduce((total, service) => total + service.reviews, 0);
  const points = rated.reduce((total, service) => total + service.rating * service.reviews, 0);
  return { reviews, average: reviews > 0 ? points / reviews : null };
}

/** Days in the chosen order. Equal amounts stay newest first. */
export function sortDays(days, { key, descending }) {
  const sign = descending ? -1 : 1;
  return [...days].sort((a, b) => (key === "credited" && sign * (a.credited - b.credited)) || (key === "date" ? sign : -1) * a.date.localeCompare(b.date));
}

/* ---------- Chart scale ---------- */

/** Round axis values that contain zero and every amount (in rupees). */
export function axisTicks(values) {
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const rough = (high - low) / 4 || 250;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((size) => size >= rough);
  const first = Math.floor(low / step);
  const last = Math.max(Math.ceil(high / step), first + (high === low ? 4 : 1));
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
}

export const formatTick = (value) => (Math.abs(value) >= 1000 ? `${Number((value / 1000).toFixed(2))}k` : String(value));

/* ---------- Search ---------- */

const normalize = (text) =>
  text.toLowerCase().replace(/(\d),(?=\d{2,3}\b)/g, "$1").replaceAll("/", "-").replace(/(\d)\.0+\b/g, "$1").replace(/[#₹,()]/g, " ");
const dateText = (date) => `${date} ${date.split("-").reverse().join("-")} ${longDate(date)} ${fullDate(date)}`;

/** Days and bookings whose date, ID, service or amount contain every word. Newest first. */
export function searchEarnings(bookings, today, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return { days: [], bookings: [] };
  const history = bookings.filter(({ date }) => date <= today).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  const matches = (...parts) => {
    const text = normalize(parts.join(" "));
    return words.every((word) => text.includes(word));
  };
  return {
    days: [...new Set(history.map(({ date }) => date))]
      .map((date) => dayEarnings(history, date))
      .filter((day) => matches(dateText(day.date), day.credited / 100)),
    bookings: history.filter((item) => matches(item.id, item.transactionId ?? "", item.serviceName, item.amount, dateText(item.date))),
  };
}
