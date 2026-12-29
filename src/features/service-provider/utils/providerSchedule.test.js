import assert from "node:assert/strict";
import { test } from "node:test";
import { createDemoState } from "../data/providerScheduleDemo.js";
import {
  addDays, currentDay, dayKey, dayState, daySummary, formatMoney, formatSlot, lostBookings, matchesBooking, overlaps, parseDay,
  shortDate, slotProblem, weekdayName, weekOf,
} from "./providerSchedule.js";

const demo = createDemoState();
const today = currentDay(demo.profile);
const slot = (start, end) => ({ start, end });

test("reference week crosses the year boundary", () => {
  const week = weekOf(today);
  assert.deepEqual([week[0], week[6]], ["2025-12-29", "2026-01-04"]);
  assert.deepEqual(weekOf("2026-01-04"), week);
  assert.deepEqual(week.map(weekdayName), ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
  assert.equal(shortDate(week[6]), "Jan 04");
});

test("dates are validated and handle leap days", () => {
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2026-02-28", 1), "2026-03-01");
  assert.equal(parseDay("2028-02-29"), "2028-02-29");
  for (const bad of ["2026-02-29", "2026-13-01", "29-12-2025", "", null, "2025-12-29x"]) assert.equal(parseDay(bad), null);
  assert.match(currentDay({ timeZone: "Asia/Kolkata" }), /^\d{4}-\d{2}-\d{2}$/);
});

test("reference Monday", () => {
  const { rows, ...summary } = daySummary(demo, today);
  assert.deepEqual(summary, { total: 4, active: 4, bookings: 8, earnings: 12500 });
  assert.deepEqual(rows.map((row) => row.service.name), ["Plumbing Service", "Home Cleaning", "Electrical Service", "Car Service"]);
  assert.equal(formatSlot(rows[0].slots[0]), "09:00 AM – 12:00 PM");
  assert.equal(formatSlot(rows[1].slots[0], "24"), "13:00 – 16:00");
  assert.equal(formatMoney(12500), "₹12,500");
});

test("demo appointments never overlap and lie inside their hours", () => {
  const live = demo.bookings.filter((item) => item.status !== "Cancelled");
  for (const a of live) {
    assert.equal(live.some((b) => b !== a && b.date === a.date && overlaps(a, b)), false, a.id);
    assert.equal(lostBookings([{ ...a, status: "Confirmed" }], a.date, a.date, demo.schedule[a.date], {}).length, 1, a.id);
  }
});

test("pausing changes the active count, not bookings or earnings", () => {
  const state = createDemoState();
  state.schedule[today].SRV1.status = "paused";
  const summary = daySummary(state, today);
  assert.deepEqual([summary.active, summary.total, summary.bookings, summary.earnings], [3, 4, 8, 12500]);
  assert.equal(dayState(summary, "today").message, "3 of 4 services available for today.");
  assert.equal(dayState({ total: 4, active: 0 }, "today").label, "All paused");
  assert.equal(dayState(daySummary(state, "2026-01-04"), "Sunday").tone, "none");
});

test("cancelled bookings are not counted and only completed ones earn", () => {
  assert.deepEqual([daySummary(demo, "2025-12-30").bookings, daySummary(demo, "2025-12-31").bookings], [0, 1]);
  assert.equal(daySummary(demo, "2025-12-31").earnings, 0);
});

test("time slots", () => {
  assert.equal(slotProblem([slot("09:00", "10:00"), slot("10:00", "11:00")]), "");
  assert.match(slotProblem([slot("09:00", "10:30"), slot("10:00", "11:00")]), /overlap/);
  assert.match(slotProblem([slot("10:00", "10:00")]), /after/);
  assert.match(slotProblem([slot("", "10:00")]), /Enter/);
  assert.match(slotProblem([]), /at least one/);
});

test("confirmed appointments are protected, pending ones are not", () => {
  const date = "2025-12-31";
  const before = demo.schedule[date];
  const after = (hours) => ({ ...before, SRV1: { status: "available", slots: [hours] } });
  assert.equal(lostBookings(demo.bookings, today, date, before, after(slot("10:00", "11:00"))).length, 0);
  assert.equal(lostBookings(demo.bookings, today, date, before, after(slot("10:30", "12:00")))[0].id, "BK3010");
  assert.equal(lostBookings(demo.bookings, today, "2026-01-02", demo.schedule["2026-01-02"], {}).length, 0);
});

test("search and day comparison", () => {
  assert.deepEqual(demo.bookings.filter((item) => matchesBooking(item, "#bk3010 diya")).map((item) => item.id), ["BK3010"]);
  const { SRV1, SRV2 } = demo.schedule[today];
  assert.equal(dayKey({ SRV1, SRV2 }), dayKey({ SRV2, SRV1 }));
});
