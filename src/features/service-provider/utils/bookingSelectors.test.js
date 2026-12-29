import assert from "node:assert/strict";
import { test } from "node:test";
import { createReferenceState } from "../data/demoBookings.js";
import { customerOf } from "../data/demoCustomers.js";
import { createDemoState } from "../data/providerScheduleDemo.js";
import { actionsFor, filterBookings, normalizeStatus, pageOf, pageWindow, serviceOptions, sortBookings, statusCounts } from "./bookingSelectors.js";
import { overlaps } from "./providerSchedule.js";

const { bookings, services } = createReferenceState();
const ids = (list) => list.map((booking) => booking.id);

test("reference bookings", () => {
  assert.equal(bookings.length, 24);
  assert.deepEqual(statusCounts(bookings), { Pending: 5, Confirmed: 12, Completed: 6, Cancelled: 1 });
  assert.deepEqual(ids(sortBookings(bookings).slice(0, 4)), ["BK-1024", "BK-1023", "BK-1022", "BK-1021"]);
  assert.equal(new Set(ids(bookings)).size, 24);
  assert.equal(bookings.some((a) => bookings.some((b) => a !== b && a.date === b.date && overlaps(a, b))), false);
});

test("every demo customer has a masked phone number", () => {
  for (const booking of [...bookings, ...createDemoState().bookings]) {
    assert.ok(booking.customerId, booking.id);
    assert.match(customerOf(booking).phone, /^\+91 \d{5} •{5}$/);
  }
  assert.equal(customerOf({ customer: "Amit Sharma" }).portrait, "amit"); // saved before customers had IDs
  assert.deepEqual(customerOf({ customer: "Someone Else" }), { phone: "", portrait: "", name: "Someone Else" });
});

test("filters are combined", () => {
  const find = (criteria) => ids(filterBookings(bookings, criteria));
  assert.deepEqual(find({ query: " PRIYA ", service: "SRV1", from: "2026-12-28", to: "2026-12-28" }), ["BK-1024"]);
  assert.deepEqual(find({ query: "priya", status: "Completed" }), []);
  assert.deepEqual(find({ query: "bk-1021" }), ["BK-1021"]);
  assert.equal(find({ query: "plumb" }).length, 6);
  assert.deepEqual(find({ from: "2026-12-26", to: "2026-12-27" }), ["BK-1023", "BK-1022"]);
  assert.equal(find({}).length, 24);
});

test("pages", () => {
  const all = [1, 2, 3, 4, 5, 6].flatMap((page) => ids(pageOf(bookings, page).rows));
  assert.deepEqual(all, ids(bookings));
  const { first, last, pages } = pageOf(bookings, 6);
  assert.deepEqual([first, last, pages], [21, 24, 6]);
  assert.equal(pageOf(bookings.slice(0, 4), 2).page, 1);
  for (const bad of [0, -3, NaN, 1.5]) assert.equal(pageOf(bookings, bad).page, 1);
  assert.deepEqual([pageOf([], 3).first, pageOf([], 3).last, pageOf([], 3).pages], [0, 0, 1]);
  assert.deepEqual([pageWindow(1, 6), pageWindow(4, 6), pageWindow(6, 6), pageWindow(1, 1)], [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [2, 3, 4, 5, 6], [1]]);
});

test("allowed changes", () => {
  const actions = (status) => actionsFor({ status });
  assert.deepEqual([actions("Pending"), actions("Confirmed"), actions("Completed"), actions("Cancelled"), actions("On hold")], [["accept", "reject"], ["complete"], [], [], []]);
});

test("status names", () => {
  assert.deepEqual(["pending", "CANCELED", "Accepted", "Rejected", ""].map(normalizeStatus), ["Pending", "Cancelled", "Confirmed", "Rejected", "Unknown"]);
});

test("services of old bookings stay searchable", () => {
  const options = serviceOptions(services.slice(0, 1), bookings);
  assert.deepEqual(options.map(({ id }) => id).sort(), ["SRV1", "SRV2", "SRV3", "SRV4"]);
});
