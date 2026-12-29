import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  axisMax, bucketDays, bucketMonths, buildOverview, buildRevenue, buildSampleReport, buildSharedReport,
  collectedPayments, donutSlices, normalizeDaily, percentChange, rankServices, readRange,
} from "./reportMetrics.js";

const fixture = JSON.parse(readFileSync(new URL("../data/reports-demo.json", import.meta.url), "utf8"));
const sample = buildSampleReport(fixture);
const row = (date, bookings, revenueINR) => ({ date, bookings, revenueINR, byService: { A: bookings } });

test("snapshot totals", () => {
  assert.deepEqual(
    [sample.users.value, sample.providers.value, sample.bookings.value, sample.revenue.value],
    [1240, 412, 8250, 875000],
  );
});

for (const [key, days, bookings, revenue, count] of [
  ["7d", 7, 1005, 100500, 7],
  ["30d", 30, 1763, 166845, 30],
  ["3m", 90, 4364, 485125, 13],
  ["1y", 365, 8250, 875000, 13],
]) {
  test(`range ${key}`, () => {
    const overview = buildOverview(sample, readRange(key));
    assert.equal(overview.bookings, bookings);
    assert.equal(overview.revenue, revenue);
    assert.equal(overview.buckets.length, count);
    const covered = overview.buckets.reduce((sum, b) => sum + (Date.parse(b.to) - Date.parse(b.from)) / 86400000 + 1, 0);
    assert.equal(covered, days);
    const byService = overview.buckets.flatMap((b) => Object.values(b.byService)).reduce((a, b) => a + b, 0);
    assert.equal(byService, bookings);
  });
}

test("the week runs Monday to Sunday with the expected values", () => {
  const { buckets } = buildOverview(sample, readRange("7d"));
  assert.deepEqual(buckets.map((b) => b.label), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  assert.deepEqual(buckets.map((b) => b.bookings), [120, 135, 142, 128, 160, 172, 148]);
  assert.deepEqual(buckets.map((b) => b.revenue), [12000, 13500, 14200, 12800, 16000, 17200, 14800]);
});

test("services rank and share", () => {
  assert.deepEqual(
    sample.services.map((s) => [s.name, s.bookings, s.share]),
    [["Plumbing", 2310, 28], ["Home Cleaning", 1980, 24], ["Electrical", 1650, 20], ["Car Services", 1320, 16], ["Pet Care", 990, 12]],
  );
});

test("six months of revenue, with June marked partial", () => {
  const { months, peak, total } = buildRevenue(sample);
  assert.deepEqual(months.map((m) => m.revenue), [47000, 96500, 82900, 155000, 175000, 153600]);
  assert.deepEqual(months.map((m) => m.partial), [false, false, false, false, false, true]);
  assert.equal(peak.key, "2026-05");
  assert.equal(total, 710000);
  assert.equal(months[5].change, null);
  assert.equal(months[4].change, 12.9);
});

test("invalid ranges fall back to 7 days", () => {
  assert.equal(readRange("99x").key, "7d");
  assert.equal(readRange(null).key, "7d");
});

test("missing days are counted and duplicate dates are not added twice", () => {
  const daily = normalizeDaily([row("2026-01-03", 5, 50), row("2026-01-01", 1, 10), row("2026-01-01", 2, 20), row("2026-02-31", 9, 9)]);
  const [bucket] = bucketDays(daily, "2026-01-01", "2026-01-03", "month");
  assert.deepEqual([bucket.bookings, bucket.revenue, bucket.missingDays, bucket.partial], [7, 70, 1, true]);
});

test("paise become rupees", () => {
  assert.equal(normalizeDaily([row("2026-01-01", 1, 125000)], "paise")[0].revenue, 1250);
  assert.equal(normalizeDaily([row("2026-01-01", 1, 1250)])[0].revenue, 1250);
});

test("calendar boundaries: leap day and new year", () => {
  const buckets = bucketDays([], "2027-12-30", "2028-03-01", "month");
  assert.deepEqual(buckets.map((b) => [b.from, b.to, b.partial]), [
    ["2027-12-30", "2027-12-31", true],
    ["2028-01-01", "2028-01-31", false],
    ["2028-02-01", "2028-02-29", false],
    ["2028-03-01", "2028-03-01", true],
  ]);
});

test("comparisons never give Infinity or NaN", () => {
  assert.equal(percentChange(5, 0), "new");
  assert.equal(percentChange(0, 0), null);
  assert.equal(percentChange(5, undefined), null);
  assert.equal(percentChange(75, 100), -25);
});

test("only successful payments are collected, each once", () => {
  const paid = { id: "1", amount: 100, status: "Success" };
  const result = collectedPayments([paid, paid, { id: "2", amount: 50, status: "Pending" }, { id: "3", amount: 70, status: "Failed" }]);
  assert.deepEqual(result, { amount: 100, count: 1, excluded: 2 });
});

test("ranking: ties by name, zero totals, duplicates, stable colours", () => {
  const list = [{ id: "b", name: "B", bookings: 0 }, { id: "a", name: "A", bookings: 0 }, { id: "b", name: "B", bookings: 0 }];
  const ranked = rankServices(list);
  assert.deepEqual(ranked.map((s) => [s.name, s.share]), [["A", 0], ["B", 0]]);
  const changed = rankServices([{ ...list[0], bookings: 9 }, list[1]]);
  assert.equal(changed.find((s) => s.id === "b").color, ranked.find((s) => s.id === "b").color);
});

test("small services become Other without losing bookings", () => {
  const ranked = rankServices(Array.from({ length: 8 }, (_, i) => ({ id: `${i}`, name: `S${i}`, bookings: i + 1 })));
  const slices = donutSlices(ranked);
  assert.equal(slices.length, 6);
  assert.equal(slices.reduce((sum, s) => sum + s.bookings, 0), 36);
});

test("axis limits cover the value with whole steps", () => {
  for (const value of [0, 1, 3, 7, 9, 41, 172, 17200, 175000, 99999]) {
    assert.ok(axisMax(value) >= value);
    assert.ok(Number.isInteger(axisMax(value) / 4));
  }
  assert.equal(axisMax(172), 200);
});

test("shared store: monthly only, future months ignored, daily ranges unavailable", () => {
  const stat = { value: 1, growth: 1 };
  const overview = [["2026-12", 5], ["2026-11", 4], ["2027-01", 9]].map(([month, bookings]) => ({ month, bookings, revenue: bookings * 10 }));
  const report = buildSharedReport(
    { overview, services: [], activities: [], stats: { customers: stat, providers: stat, bookings: stat, revenue: stat } },
    "2026-12-29",
  );
  assert.deepEqual(report.months.map((m) => [m.key, m.to]), [["2026-11", "2026-11-30"], ["2026-12", "2026-12-29"]]);
  assert.equal(buildOverview(report, readRange("7d")).buckets, null);
  assert.equal(buildOverview(report, readRange("30d")).buckets, null);
  const year = buildOverview(report, readRange("1y"));
  assert.deepEqual([year.bookings, year.monthly, year.to], [9, true, "2026-12-29"]);
  assert.deepEqual(bucketMonths([], "2026-12-29"), []);
});
