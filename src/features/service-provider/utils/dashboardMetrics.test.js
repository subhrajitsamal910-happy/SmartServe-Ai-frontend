import assert from "node:assert/strict";
import { test } from "node:test";
import { createDemoState } from "../data/providerScheduleDemo.js";
import { activeOn, bookingGrowth, bookingOverview, countTicks, EARNINGS_RANGES, earningsOverview, OVERVIEW_RANGES, topServices } from "./dashboardMetrics.js";
import { earningsSummary, inPeriod } from "./earningsMetrics.js";

const TODAY = "2025-12-29";
const { bookings, services, schedule } = createDemoState();
const booking = (id, date, extra) => ({ id, date, start: "09:00", end: "10:00", amount: 100, status: "Completed", serviceId: "A", ...extra });

test("the booking overview counts every booking of its period once", () => {
  const months = bookingOverview(bookings, "6m", TODAY);
  assert.deepEqual(months.map(({ label }) => label), ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);
  assert.deepEqual(months.map(({ total }) => total), [0, 0, 0, 2, 3, 23]);
  const from = { "7d": "2025-12-23", "30d": "2025-11-30", "3m": "2025-10-01", "6m": "2025-07-01", "12m": "2025-01-01" };
  for (const { id } of OVERVIEW_RANGES) {
    const sum = bookingOverview(bookings, id, TODAY).reduce((total, bucket) => total + bucket.total, 0);
    assert.equal(sum, inPeriod(bookings, { from: from[id], to: TODAY }).length, id);
  }
  assert.equal(bookingOverview([], "30d", TODAY).length, 30);
  assert.equal(bookingOverview([], "12m", "2026-01-31")[0].title, "February 2025");
});

test("the axis has round whole numbers", () => {
  assert.deepEqual(countTicks([0, 23]), [0, 5, 10, 15, 20, 25]);
  assert.deepEqual(countTicks([0]), [0, 1, 2, 3, 4]);
  assert.deepEqual(countTicks([16]), [0, 5, 10, 15, 20]);
  assert.deepEqual(countTicks([480]), [0, 100, 200, 300, 400, 500]);
});

test("the bars of the earnings summary add up to its amount", () => {
  for (const { id } of EARNINGS_RANGES) {
    const { credited, bars } = earningsOverview(bookings, id, TODAY);
    assert.equal(bars.reduce((total, bar) => total + bar.credited, 0), credited, id);
  }
  const { month, week } = earningsSummary(bookings, TODAY);
  assert.equal(earningsOverview(bookings, "month", TODAY).credited, month.credited);
  assert.equal(earningsOverview(bookings, "month", TODAY).growth, month.growth);
  assert.equal(earningsOverview(bookings, "week", TODAY).credited, week.credited);
  assert.equal(earningsOverview(bookings, "week", TODAY).growth, week.growth);
});

test("only paid, completed work is earned, and nothing is compared with zero", () => {
  const list = [booking("1", TODAY), booking("2", TODAY, { status: "Cancelled" }), booking("3", TODAY, { payment: "Pending" })];
  const day = earningsOverview(list, "today", TODAY);
  assert.equal(day.credited, 10000);
  assert.equal(day.growth, null);
  assert.equal(earningsOverview([], "today", TODAY).bars.length, 0);
  const leap = earningsOverview([booking("1", "2023-02-28"), booking("2", "2023-03-01"), booking("3", "2024-02-29")], "year", "2024-02-29");
  assert.equal(leap.growth, 0);
});

test("growth is a percentage only when there is enough to compare with", () => {
  const many = (count, month) => Array.from({ length: count }, (_, index) => booking(`${month}-${index}`, `2025-${month}-10`));
  assert.deepEqual(bookingGrowth([...many(5, "11"), ...many(6, "12")], TODAY), { value: 20, unit: "%" });
  assert.deepEqual(bookingGrowth([...many(3, "11"), ...many(2, "12")], TODAY), { value: -1, unit: "" });
  assert.deepEqual(bookingGrowth(many(4, "12"), TODAY), { value: 4, unit: "" });
  assert.equal(bookingGrowth([], TODAY), null);
});

test("top services are ordered by their bookings", () => {
  const list = [booking("1", TODAY, { serviceId: "SRV3" }), booking("2", TODAY, { serviceId: "SRV3" }), booking("3", TODAY, { serviceId: "SRV1" })];
  assert.deepEqual(topServices(services, list).map(({ id, bookings: count }) => [id, count]), [["SRV3", 2], ["SRV1", 1]]);
  assert.equal(topServices(services, bookings).length, 3);
  assert.equal(activeOn(schedule["2025-12-31"], services), 2);
  assert.equal(activeOn({}, services), 0);
});
