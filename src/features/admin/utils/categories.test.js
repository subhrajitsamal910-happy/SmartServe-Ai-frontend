import assert from "node:assert/strict";
import { test } from "node:test";
import { addCategories } from "../data/categoryData.js";
import { SERVICE_CATEGORIES } from "../data/dashboardData.js";
import {
  formatDay, listedLabel, localTimestamp, paginate, selectCategories, summarize, validateCategory, withLinks,
} from "./categories.js";

const services = SERVICE_CATEGORIES.map((category) => ({ category }));
const seed = (state = { services, providers: [] }) => addCategories(structuredClone(state), SERVICE_CATEGORIES).categories;
const rows = withLinks(seed(), services, []);
const names = (list) => list.map((item) => item.name);

test("project categories come first in newest order", () => {
  assert.deepEqual(names(selectCategories(rows, { query: "", status: "" })), [
    "Plumbing", "Cleaning", "Electrical", "Car Services", "Pet Care", "Computer Repair", "Painting", "Catering",
  ]);
});

test("categories used by saved services are kept", () => {
  const list = seed({ services: [{ category: "Gardening" }], providers: [{ category: "Plumbing" }] });
  assert.equal(list.length, 9);
  assert.equal(list.at(-1).name, "Gardening");
  assert.equal(new Set(list.map((item) => item.id)).size, 9);
});

test("totals add up and come from linked services", () => {
  assert.deepEqual(summarize(rows), { total: 8, active: 7, inactive: 1, services: 8 });
  assert.deepEqual(summarize([]), { total: 0, active: 0, inactive: 0, services: 0 });
  assert.deepEqual([listedLabel(8), listedLabel(125), listedLabel(126)], ["8", "125", "125+"]);
});

test("query and status work together", () => {
  assert.deepEqual(names(selectCategories(rows, { query: "PET", status: "Inactive" })), ["Pet Care"]);
  assert.deepEqual(selectCategories(rows, { query: "pet", status: "Active" }), []);
});

test("same creation time: the later ID comes first", () => {
  const at = (id) => ({ id, name: id, description: "", status: "Active", createdAt: "2026-12-29" });
  assert.deepEqual(names(selectCategories([at("CT9"), at("CT10")], { query: "", status: "" })), ["CT10", "CT9"]);
});

test("pages are clamped", () => {
  const page = (list, number) => {
    const { page: current, pages, start, visible } = paginate(list, number);
    return [current, pages, start, visible.length];
  };
  assert.deepEqual(page(rows, 1), [1, 2, 0, 5]);
  assert.deepEqual(page(rows, 2), [2, 2, 5, 3]);
  assert.deepEqual(page(rows.slice(0, 5), 99), [1, 1, 0, 5]);
  assert.deepEqual(page([], 3), [1, 1, 0, 0]);
});

test("validation", () => {
  const check = (name, description = "", ownId) => Object.keys(validateCategory({ name, description }, rows, ownId));
  assert.deepEqual(check("   "), ["name"]);
  assert.deepEqual(check("A"), ["name"]);
  assert.deepEqual(check("x".repeat(61)), ["name"]);
  assert.deepEqual(check("  pLuMbInG  "), ["name"]);
  assert.deepEqual(check("pet   care"), ["name"]);
  assert.deepEqual(check("Pet & Care, Inc."), []);
  assert.deepEqual(check("plumbing", "", rows[0].id), []);
  assert.deepEqual(check("Gardening", "x".repeat(251)), ["description"]);
});

test("dates keep the day they were saved on", () => {
  assert.equal(formatDay("2026-01-12"), "Jan 12, 2026");
  assert.equal(formatDay("2026-01-05T23:59:00.000-08:00"), "Jan 05, 2026");
  const now = new Date(2026, 11, 29, 0, 5);
  assert.equal(formatDay(localTimestamp(now)), "Dec 29, 2026");
  assert.equal(Date.parse(localTimestamp(now)), now.getTime());
});
