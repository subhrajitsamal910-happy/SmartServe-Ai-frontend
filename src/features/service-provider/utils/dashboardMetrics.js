// Figures of the provider dashboard. They use the same rules as Manage Bookings and Earnings.
import { dailyEarnings, growth, inPeriod, periodsOf, totalsOf } from "./earningsMetrics.js";
import { addDays, fullDate, longDate, monthName, parseDay, shortDate } from "./providerSchedule.js";

export const OVERVIEW_RANGES = [
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "3m", label: "Last 3 Months" },
  { id: "6m", label: "Last 6 Months" },
  { id: "12m", label: "Last 12 Months" },
];

export const EARNINGS_RANGES = [
  { id: "today", label: "Today", against: "yesterday" },
  { id: "week", label: "This Week", against: "last week" },
  { id: "month", label: "This Month", against: "last month" },
  { id: "last-month", label: "Last Month", against: "the month before" },
  { id: "year", label: "This Year", against: "last year" },
];

/* ---------- Periods ---------- */

const MIN_FOR_PERCENT = 5; // a percentage of fewer bookings says very little

const firstOf = (month) => `${month}-01`;
const lastOf = (month) => addDays(firstOf(shiftMonth(month, 1)), -1);
const earlier = (a, b) => (a < b ? a : b);

function shiftMonth(month, count) {
  const index = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + count;
  return `${String(Math.floor(index / 12)).padStart(4, "0")}-${String((index % 12) + 1).padStart(2, "0")}`;
}

/** Period cut into days, blocks of seven days, or calendar months. */
function split({ from, to }, unit) {
  const parts = [];
  for (let start = from; start <= to; start = addDays(parts.at(-1).to, 1)) {
    const end = unit === "month" ? lastOf(start.slice(0, 7)) : addDays(start, unit === "week" ? 6 : 0);
    parts.push({ from: start, to: earlier(end, to) });
  }
  return parts;
}

const TEXT = {
  day: ({ from }) => ({ label: shortDate(from), title: longDate(from) }),
  week: ({ from, to }) => ({ label: shortDate(from), title: from === to ? longDate(from) : `${shortDate(from)} – ${longDate(to)}` }),
  month: ({ from }) => ({ label: shortDate(from).split(" ")[0], title: monthName(from) }),
};

/** Totals of every part of the period, oldest first. */
const bucketsOf = (bookings, period, unit) =>
  split(period, unit).map((part) => ({ key: part.from, ...TEXT[unit](part), ...totalsOf(inPeriod(bookings, part)) }));

/* ---------- Booking overview ---------- */

/** Bookings by the date of the service, up to today. */
export function bookingOverview(bookings, id, today) {
  const month = today.slice(0, 7);
  const [from, unit] = {
    "7d": [addDays(today, -6), "day"],
    "30d": [addDays(today, -29), "day"],
    "3m": [firstOf(shiftMonth(month, -2)), "week"],
    "6m": [firstOf(shiftMonth(month, -5)), "month"],
    "12m": [firstOf(shiftMonth(month, -11)), "month"],
  }[id];
  return bucketsOf(bookings, { from, to: today }, unit);
}

/** Round axis values from zero that contain every count. */
export function countTicks(values) {
  const high = Math.max(4, ...values);
  const power = 10 ** Math.floor(Math.log10(high / 5));
  const step = Math.max(1, [1, 2, 5, 10].map((factor) => factor * power).find((size) => size * 5 >= high));
  return Array.from({ length: Math.ceil(high / step) + 1 }, (_, index) => index * step);
}

/* ---------- Earnings ---------- */

function yearsOf(today) {
  const before = Number(today.slice(0, 4)) - 1;
  const sameDay = parseDay(`${before}${today.slice(4)}`) ?? `${before}-02-28`;
  return { year: { from: `${today.slice(0, 4)}-01-01`, to: today }, yearBefore: { from: `${before}-01-01`, to: sameDay } };
}

/** The chosen period, and the same part of the one before. */
function earningsPeriods(id, today) {
  const { month, lastMonth, monthBefore, week, weekBefore } = periodsOf(today);
  const { year, yearBefore } = yearsOf(today);
  const twoMonthsAgo = shiftMonth(today.slice(0, 7), -2);
  return {
    today: [{ from: today, to: today }, { from: addDays(today, -1), to: addDays(today, -1) }],
    week: [week, weekBefore],
    month: [month, monthBefore],
    "last-month": [lastMonth, { from: firstOf(twoMonthsAgo), to: lastOf(twoMonthsAgo) }],
    year: [year, yearBefore],
  }[id];
}

/** One bar per hour in which a job started. */
function hourBuckets(bookings, date) {
  const jobs = inPeriod(bookings, { from: date, to: date });
  if (jobs.length === 0) return [];
  const hours = jobs.map(({ start }) => Number(start.slice(0, 2)));
  const first = Math.min(...hours);
  return Array.from({ length: Math.max(...hours) - first + 1 }, (_, index) => {
    const hour = first + index;
    const label = `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
    return { key: `${date}T${hour}`, label, title: `${fullDate(date)}, ${label}`, ...totalsOf(jobs.filter((_, job) => hours[job] === hour)) };
  });
}

/** Credited amount (in paise) of a period, its change, and the bars that add up to it. */
export function earningsOverview(bookings, id, today) {
  const [period, before] = earningsPeriods(id, today);
  const { credited } = totalsOf(inPeriod(bookings, period));
  const previous = totalsOf(inPeriod(bookings, before)).credited;
  let bars;
  if (id === "today") bars = hourBuckets(bookings, today);
  else if (id === "week") bars = dailyEarnings(bookings, period).map((day) => ({ ...day, key: day.date, ...TEXT.day({ from: day.date }), label: longDate(day.date).slice(0, 3) }));
  else bars = bucketsOf(bookings, period, id === "year" ? "month" : "week");
  return { credited, previous, growth: growth(credited, previous), bars };
}

/* ---------- Cards ---------- */

/** Bookings of this month against the same days last month: in percent, or as a number when there were only a few. */
export function bookingGrowth(bookings, today) {
  const { month, monthBefore } = periodsOf(today);
  const current = inPeriod(bookings, month).length;
  const previous = inPeriod(bookings, monthBefore).length;
  if (current === 0 && previous === 0) return null;
  return previous >= MIN_FOR_PERCENT ? { value: growth(current, previous), unit: "%" } : { value: current - previous, unit: "" };
}

/** The provider's services with the most bookings. Services without a booking are left out. */
export function topServices(services, bookings, count = 3) {
  return services
    .map((service) => ({ ...service, bookings: bookings.filter(({ serviceId }) => serviceId === service.id).length }))
    .filter((service) => service.bookings > 0)
    .sort((a, b) => b.bookings - a.bookings || a.name.localeCompare(b.name))
    .slice(0, count);
}

/** Services that take bookings on the day, as shown on the Active Services page. */
export const activeOn = (day, services) => services.filter(({ id }) => day[id]?.status === "available").length;

