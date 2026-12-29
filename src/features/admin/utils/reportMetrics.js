// Pure calculations for Reports & Analytics. No React and no storage, so
// reportMetrics.test.js can run this file directly in Node.

export const RANGES = [
  { key: "7d", label: "7 Days", days: 7, unit: "day" },
  { key: "30d", label: "30 Days", days: 30, unit: "day" },
  { key: "3m", label: "3 Months", days: 90, unit: "week", months: 3 },
  { key: "1y", label: "1 Year", days: 365, unit: "month", months: 12 },
];

/** The range named in the URL, or 7 Days when it is missing or invalid. */
export const readRange = (value) => RANGES.find((range) => range.key === value) ?? RANGES[0];

/* ---------- Dates: always "YYYY-MM-DD" text, calculated in UTC so no time zone can shift a day ---------- */

const DAY = 86400000;
const toTime = (day) => Date.parse(`${day}T00:00:00Z`);
const toDay = (time) => new Date(time).toISOString().slice(0, 10);
const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toTime(value)) && toDay(toTime(value)) === value;

export const addDays = (day, count) => toDay(toTime(day) + count * DAY);
const daysBetween = (from, to) => (toTime(to) - toTime(from)) / DAY + 1;
const monthEnd = (month) => toDay(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0));
const mondayOf = (day) => addDays(day, -((new Date(toTime(day)).getUTCDay() + 6) % 7));

const formatter = (options) => {
  const format = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...options });
  return (day) => format.format(toTime(day));
};
const weekday = formatter({ weekday: "short" });
const shortDay = formatter({ day: "numeric", month: "short" });
const fullDay = formatter({ day: "numeric", month: "short", year: "numeric" });
const shortMonth = (day) => formatter({ month: "short" })(day).slice(0, 3);

/** "28 Jun 2026", "22 Jun – 28 Jun 2026" or "29 Jun 2025 – 28 Jun 2026". */
export function formatPeriod(from, to) {
  if (from === to) return fullDay(from);
  return `${from.slice(0, 4) === to.slice(0, 4) ? shortDay(from) : fullDay(from)} – ${fullDay(to)}`;
}

/* ---------- Money and comparisons ---------- */

/** Change in percent, "new" when it started from zero, or null when there is nothing to compare. */
export function percentChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null;
  if (previous === 0) return current > 0 ? "new" : null;
  return Math.round((1000 * (current - previous)) / previous) / 10;
}

/** Successful payments only. Pending and failed amounts were never collected. */
export function collectedPayments(payments) {
  const unique = [...new Map(payments.map((payment) => [payment.id, payment])).values()];
  const paid = unique.filter((payment) => payment.status === "Success");
  return { amount: paid.reduce((total, payment) => total + payment.amount, 0), count: paid.length, excluded: unique.length - paid.length };
}

/** Upper end of an axis with four equal steps, so both axes share their grid lines. */
export function axisMax(value) {
  const step = Math.max(1, value / 4);
  const power = 10 ** Math.floor(Math.log10(step));
  const nice = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((size) => size >= step && Number.isInteger(size));
  return 4 * nice;
}

/* ---------- Rows ---------- */

/** Sorted daily rows in whole rupees. A repeated date counts once: the last row wins. */
export function normalizeDaily(rows, moneyUnit = "rupee") {
  const byDate = new Map();
  for (const { date, bookings, revenueINR, byService = {} } of rows) {
    if (!isDay(date)) continue;
    const revenue = moneyUnit === "paise" ? Math.round(revenueINR / 100) : revenueINR;
    byDate.set(date, { date, bookings, revenue, byService });
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function addInto(target, row) {
  target.bookings += row.bookings;
  target.revenue += row.revenue;
  for (const [name, count] of Object.entries(row.byService)) {
    target.byService[name] = (target.byService[name] ?? 0) + count;
  }
}

const emptyBucket = (key, from) => ({ key, from, to: from, bookings: 0, revenue: 0, byService: {}, missingDays: 0 });

const BUCKET_KEYS = { day: (day) => day, week: mondayOf, month: (day) => day.slice(0, 7) };

const LABELS = {
  day: ({ from }, _, all) => (all.length <= 7 ? weekday(from) : shortDay(from)),
  week: ({ from }) => shortDay(from),
  // The first month and every January carry the year, so "Jun ’25" and "Jun" stay apart.
  month: ({ from }, index) => (index === 0 || from.slice(5, 7) === "01" ? `${shortMonth(from)} ’${from.slice(2, 4)}` : shortMonth(from)),
};

function isPartial(unit, { from, to }) {
  if (unit === "week") return daysBetween(from, to) < 7;
  return unit === "month" && (!from.endsWith("-01") || to !== monthEnd(to.slice(0, 7)));
}

function finish(buckets, unit) {
  return buckets.map((bucket, index) => ({
    ...bucket,
    label: LABELS[unit](bucket, index, buckets),
    title: formatPeriod(bucket.from, bucket.to),
    partial: isPartial(unit, bucket),
  }));
}

function totals(buckets) {
  const total = emptyBucket("", "");
  buckets.forEach((bucket) => addInto(total, bucket));
  return { bookings: total.bookings, revenue: total.revenue };
}

/** Groups every calendar day from `from` to `to` once, including days without a row. */
export function bucketDays(daily, from, to, unit) {
  const rows = new Map(daily.map((row) => [row.date, row]));
  const buckets = new Map();
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const key = BUCKET_KEYS[unit](day);
    if (!buckets.has(key)) buckets.set(key, emptyBucket(key, day));
    const bucket = buckets.get(key);
    bucket.to = day;
    const row = rows.get(day);
    if (row) addInto(bucket, row);
    else bucket.missingDays += 1;
  }
  return finish([...buckets.values()], unit);
}

/** Monthly totals as buckets. The month of the reporting day only runs up to that day. */
export function bucketMonths(monthly, asOf) {
  const byMonth = new Map(monthly.filter(({ month }) => month <= asOf.slice(0, 7)).map((row) => [row.month, row]));
  return [...byMonth.values()]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(({ month, bookings, revenue }) => ({
      ...emptyBucket(month, `${month}-01`),
      to: month === asOf.slice(0, 7) ? asOf : monthEnd(month),
      bookings,
      revenue,
    }));
}

/**
 * Data of the Bookings Overview for one range. `buckets` is null when the source
 * has no daily figures: they are reported as unavailable, never estimated.
 */
export function buildOverview(report, range) {
  let buckets = null;
  if (report.daily) {
    buckets = bucketDays(report.daily, addDays(report.asOf, 1 - range.days), report.asOf, range.unit);
  } else if (range.months) {
    buckets = finish(report.months.slice(-range.months), "month");
  }
  if (!buckets?.length) return { range, buckets: null };
  return { range, buckets, from: buckets[0].from, to: buckets.at(-1).to, monthly: !report.daily, ...totals(buckets) };
}

/** Latest months for the revenue chart, each with its change against the month before. */
export function buildRevenue(report, count = 6) {
  const all = report.months;
  const months = finish(all.slice(-count), "month").map((month, index, shown) => {
    const previous = all[all.length - shown.length + index - 1];
    // Only complete months are compared, because the periods have to be equal.
    const comparable = previous && !month.partial && !isPartial("month", previous);
    return { ...month, change: comparable ? percentChange(month.revenue, previous.revenue) : null };
  });
  const peak = months.reduce((best, month) => (month.revenue > (best?.revenue ?? 0) ? month : best), null);
  return { months, peak, total: totals(months).revenue, from: months[0]?.from, to: months.at(-1)?.to };
}

/* ---------- Services ---------- */

// One colour per position in the service catalogue, so ranking changes never repaint a service.
export const SERVICE_COLORS = ["#5726D4", "#7C93F5", "#119C8D", "#EE8722", "#B79CF6", "#C93A72", "#2F6FB5", "#7D8A2B"];
export const OTHER_COLOR = "#8B86A3";

/** `services` in catalogue order: ranked by bookings, ties by name, with share and colour. */
export function rankServices(services) {
  const unique = [...new Map(services.map((service) => [service.id, service])).values()];
  const total = unique.reduce((sum, service) => sum + service.bookings, 0);
  return unique
    .map((service, index) => ({
      ...service,
      color: SERVICE_COLORS[index] ?? OTHER_COLOR,
      share: total ? (100 * service.bookings) / total : 0,
    }))
    .sort((a, b) => b.bookings - a.bookings || a.name.localeCompare(b.name))
    .map((service, index) => ({ ...service, rank: index + 1 }));
}

/** Donut slices: at most six. Smaller services are combined into "Other". */
export function donutSlices(ranked) {
  if (ranked.length <= 6) return ranked;
  const rest = ranked.slice(5);
  const sum = (key) => rest.reduce((total, service) => total + service[key], 0);
  return [...ranked.slice(0, 5), { id: "other", name: "Other", color: OTHER_COLOR, bookings: sum("bookings"), share: sum("share"), combines: rest.length }];
}

export const formatShare = (share) => `${Number(share.toFixed(1))}%`;

/* ---------- Report sources ---------- */

const latestFirst = (activities) =>
  [...new Map(activities.map((item) => [item.id, item])).values()].sort((a, b) => b.time - a.time);

/** Report of the shared admin store: everything comes from the dashboard's own data. */
export function buildSharedReport(data, asOf) {
  const months = bucketMonths(data.overview, asOf);
  const { stats } = data;
  return {
    mode: "shared",
    asOf,
    daily: null,
    months,
    from: months[0]?.from ?? asOf,
    to: months.at(-1)?.to ?? asOf,
    users: stats.customers,
    providers: stats.providers,
    bookings: stats.bookings,
    revenue: stats.revenue,
    services: rankServices(
      [...data.services].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })).map(({ id, name, category, bookings }) => ({ id, name, category, bookings, growth: null })),
    ),
    activities: latestFirst(data.activities),
  };
}

/** Report of the supplied example file. It is never mixed with the shared store. */
export function buildSampleReport(fixture) {
  const daily = normalizeDaily(fixture.daily);
  const growth = fixture.illustrativeGrowthPct;
  const months = bucketDays(daily, fixture.start, fixture.asOf, "month");
  const total = emptyBucket("", "");
  daily.forEach((row) => addInto(total, row));
  return {
    mode: "sample",
    asOf: fixture.asOf,
    now: Date.parse(fixture.snapshotTime),
    daily,
    months,
    from: fixture.start,
    to: fixture.asOf,
    users: { value: fixture.users, growth: growth.users },
    providers: { value: fixture.providers, growth: growth.providers },
    bookings: { value: total.bookings, growth: growth.bookings },
    revenue: { value: total.revenue, growth: growth.revenue },
    services: rankServices(
      Object.entries(total.byService).map(([name, bookings]) => ({ id: name, name, category: name, bookings, growth: growth.byService[name] ?? null })),
    ),
    activities: latestFirst(fixture.activities.map((item) => ({ ...item, time: Date.parse(item.time) }))),
  };
}
