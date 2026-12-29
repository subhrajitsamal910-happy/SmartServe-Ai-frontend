import assert from "node:assert/strict";
import { test } from "node:test";
import { createDemoState } from "../data/providerScheduleDemo.js";
import {
  averageRating, axisTicks, dailyEarnings, dayEarnings, earningsSummary, formatTick, growth, periodsOf, rangeProblem, resolveRange, searchEarnings,
  sortDays, totalsOf, uniqueBookings,
} from "./earningsMetrics.js";
import { monthlyReport } from "./earningsReport.js";
import { daySummary, formatMoney } from "./providerSchedule.js";

const { bookings, ...demo } = createDemoState();
const SUNDAY = "2025-12-28";
const reference = { from: "2025-12-22", to: SUNDAY };

test("reference week", () => {
  const days = dailyEarnings(bookings, reference);
  assert.deepEqual(days.map((day) => day.credited / 100), [3500, 4200, 5100, 4800, 6200, 5700, 6000]);
  assert.deepEqual(days.slice(4).map((day) => [day.total, day.completed, day.cancelled]), [[2, 2, 0], [3, 3, 0], [4, 3, 1]]);
  const monday = dayEarnings(bookings, "2025-12-22");
  assert.deepEqual([monday.credited, monday.pending], [350000, 150000]);
  assert.deepEqual(axisTicks(days.map((day) => day.credited / 100)).map(formatTick), ["0", "2k", "4k", "6k", "8k"]);
});

test("figures on the reference Sunday", () => {
  const { lifetime, month, week } = earningsSummary(bookings, SUNDAY);
  assert.equal(lifetime.credited, 8540000);
  assert.deepEqual([month.credited, month.total, month.completed, month.cancelled, month.pending], [3550000, 15, 13, 2, 150000]);
  assert.equal(Math.round(month.growth), 18);
  assert.deepEqual([week.credited, week.growth], [3550000, null]);
});

test("figures on the shared demo day agree with Active Services", () => {
  const today = demo.profile.clock;
  const { month, week, lifetime } = earningsSummary(bookings, today);
  assert.deepEqual([week.credited, month.credited, lifetime.credited], [1250000, 4800000, 9790000]);
  for (const day of dailyEarnings(bookings, { from: "2025-12-22", to: today })) {
    assert.equal(day.credited / 100, daySummary({ ...demo, bookings }, day.date).earnings, day.date);
  }
});

test("periods", () => {
  assert.deepEqual(periodsOf("2026-03-31").monthBefore, { from: "2026-02-01", to: "2026-02-28" });
  assert.deepEqual(periodsOf("2028-03-29").monthBefore, { from: "2028-02-01", to: "2028-02-29" });
  assert.deepEqual(periodsOf("2026-01-01"), {
    month: { from: "2026-01-01", to: "2026-01-01" },
    lastMonth: { from: "2025-12-01", to: "2025-12-31" },
    monthBefore: { from: "2025-12-01", to: "2025-12-01" },
    week: { from: "2025-12-29", to: "2026-01-01" },
    weekBefore: { from: "2025-12-22", to: "2025-12-25" },
  });
  assert.deepEqual(dailyEarnings([], { from: "2025-12-30", to: "2026-01-02" }).map((day) => day.date), ["2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02"]);
});

test("ranges from the address", () => {
  const range = (id, from, to) => resolveRange({ id, from, to }, SUNDAY);
  assert.deepEqual(range(null), { id: "7d", label: "Last 7 Days", ...reference });
  assert.equal(range("30d").from, "2025-11-29");
  assert.deepEqual(range("custom", "2025-12-25", "2025-12-25").from, "2025-12-25");
  assert.equal(range("last-month").to, "2025-11-30");
  for (const bad of [range("nope"), range("constructor"), range("custom"), range("custom", "2025-12-28", "2025-12-01"), range("custom", "2025-02-30", "2025-03-02")]) {
    assert.equal(bad.id, "7d");
  }
  assert.match(rangeProblem("2025-12-01", "2025-12-29", SUNDAY), /up to/);
  assert.match(rangeProblem("2020-01-01", SUNDAY, SUNDAY), /at most/);
});

test("growth has no made-up percentages", () => {
  assert.deepEqual([growth(150, 100), growth(50, 100), growth(5, 0), growth(0, 0), growth(5, -5)], [50, -50, null, null, null]);
});

test("payments", () => {
  const job = { id: "A", date: SUNDAY, status: "Completed", amount: 100.1 };
  const list = uniqueBookings([job, job, { ...job, id: "B", amount: 200.2, refund: 50 }, { ...job, id: "C", payment: "Pending" }, { ...job, id: "D", status: "Cancelled" }]);
  assert.deepEqual(totalsOf(list), { total: 4, completed: 3, cancelled: 1, credited: 25030, pending: 10010 });
  assert.equal(formatMoney(250.3), "₹250.30");
  assert.equal(formatMoney(123456), "₹1,23,456");
});

test("axis contains zero and every value", () => {
  assert.deepEqual(axisTicks([0, 0]), [0, 250, 500, 750, 1000]);
  assert.deepEqual(axisTicks([]), [0, 250, 500, 750, 1000]);
  for (const values of [[12500], [-500, 900], [3, 7], [99999, 1]]) {
    const ticks = axisTicks(values);
    assert.ok(ticks.includes(0) && ticks[0] <= Math.min(...values) && ticks.at(-1) >= Math.max(...values), String(values));
    assert.ok(ticks.length <= 7, String(ticks));
  }
});

test("search", () => {
  const find = (query) => {
    const found = searchEarnings(bookings, SUNDAY, query);
    return [...found.days.map((day) => day.date), ...found.bookings.map((booking) => booking.id)];
  };
  for (const query of ["₹6,000", "6000", " 6,000.00 "]) assert.equal(find(query)[0], SUNDAY, query);
  assert.deepEqual(find("#bk2902"), ["BK2902"]);
  assert.deepEqual(find("txn2901"), ["BK2901"]);
  for (const query of ["Dec 28, 2025", "28 december", "28/12/2025", "2025-12-28"]) assert.deepEqual(find(query), [SUNDAY, "BK2912", "BK2913", "BK2914", "BK2915"], query);
  assert.ok(find("PLUMBING").length === 6);
  assert.deepEqual([find("  "), find("BK3001"), find("zzz")], [[], [], []]);
});

test("sorting keeps equal amounts newest first", () => {
  const days = dailyEarnings(bookings, { from: "2025-12-19", to: "2025-12-23" });
  const order = (key, descending) => sortDays(days, { key, descending }).map((day) => Number(day.date.slice(8)));
  assert.deepEqual(order("date", true), [23, 22, 21, 20, 19]);
  assert.deepEqual(order("date", false), [19, 20, 21, 22, 23]);
  assert.deepEqual(order("credited", true), [23, 22, 21, 20, 19]);
  assert.deepEqual(order("credited", false), [21, 20, 19, 22, 23]);
});

test("monthly report", () => {
  const { filename, rows } = monthlyReport(bookings, SUNDAY);
  assert.equal(filename, "SmartServe-Earnings-2025-12.csv");
  assert.equal(rows.length, 30);
  assert.deepEqual(rows[22], ["2025-12-22", 2, 2, 0, 3500, 1500]);
  assert.deepEqual(rows.at(-1), ["Total", 15, 13, 2, 35500, 1500]);
});

test("average rating is weighted by reviews", () => {
  assert.equal(averageRating(demo.services).average.toFixed(1), "4.8");
  assert.equal(averageRating([{ rating: 5, reviews: 7 }, { rating: 4, reviews: 3 }, { rating: null, reviews: 0 }]).average, 4.7);
  assert.equal(averageRating([]).average, null);
});
