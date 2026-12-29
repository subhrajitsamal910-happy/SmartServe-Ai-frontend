import { matches } from "./entities.js";

export const PAGE_SIZE = 5;
export const CATEGORY_STATUSES = ["Active", "Inactive"];
export const NAME_LIMITS = { min: 2, max: 60 };
export const DESCRIPTION_LIMIT = 250;
const LISTED_LIMIT = 125;

export const cleanText = (value) => value.trim().replace(/\s+/g, " ");
export const sameName = (a, b) => cleanText(a).toLowerCase() === cleanText(b).toLowerCase();

/** Returns { field: message } for the category forms. `ownId` is the category being edited. */
export function validateCategory({ name, description }, categories, ownId) {
  const errors = {};
  const text = cleanText(name);
  if (!text) errors.name = "Category name is required.";
  else if (text.length < NAME_LIMITS.min) errors.name = `Use at least ${NAME_LIMITS.min} characters.`;
  else if (text.length > NAME_LIMITS.max) errors.name = `Use ${NAME_LIMITS.max} characters or fewer.`;
  else if (categories.some((item) => item.id !== ownId && sameName(item.name, text))) {
    errors.name = "A category with this name already exists.";
  }
  if (cleanText(description).length > DESCRIPTION_LIMIT) {
    errors.description = `Use ${DESCRIPTION_LIMIT} characters or fewer.`;
  }
  return errors;
}

const countByCategory = (records) => {
  const counts = new Map();
  for (const { category } of records) counts.set(category, (counts.get(category) ?? 0) + 1);
  return counts;
};

/** Adds the number of linked services and providers to every category. */
export function withLinks(categories, services, providers) {
  const serviceCounts = countByCategory(services);
  const providerCounts = countByCategory(providers);
  return categories.map((category) => ({
    ...category,
    services: serviceCounts.get(category.name) ?? 0,
    providers: providerCounts.get(category.name) ?? 0,
  }));
}

/** Totals of all categories. Search, filters and paging never change them. */
export function summarize(rows) {
  const active = rows.filter((row) => row.status === "Active").length;
  return {
    total: rows.length,
    active,
    inactive: rows.length - active,
    services: rows.reduce((total, row) => total + row.services, 0),
  };
}

/** The card shows exact counts up to 125 and "125+" above that. */
export const listedLabel = (count) => (count > LISTED_LIMIT ? `${LISTED_LIMIT}+` : String(count));

const idNumber = (category) => Number(category.id.slice(2)) || 0;

/** Filtered rows, newest first. The higher ID wins when two were created at the same time. */
export const selectCategories = (rows, { query, status }) =>
  rows
    .filter((row) => (!status || row.status === status) && matches({ name: row.name, description: row.description }, query))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || idNumber(b) - idNumber(a));

/** Rows of one page. A page that no longer exists becomes the last one. */
export function paginate(rows, requested) {
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, requested), pages);
  const start = (page - 1) * PAGE_SIZE;
  return { page, pages, start, visible: rows.slice(start, start + PAGE_SIZE) };
}

export const activeCategoryNames = (categories) =>
  categories.filter((category) => category.status === "Active").map((category) => category.name);

/** "1 service", "3 providers" */
export const countLabel = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/** Local time with its UTC offset, so the calendar day stays the same in every time zone. */
export function localTimestamp(date = new Date()) {
  const offset = -date.getTimezoneOffset();
  const pad = (value) => String(Math.trunc(Math.abs(value))).padStart(2, "0");
  const local = new Date(date.getTime() + offset * 60_000).toISOString().slice(0, 23);
  return `${local}${offset < 0 ? "-" : "+"}${pad(offset / 60)}:${pad(offset % 60)}`;
}

const dayFormat = new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

/** "Jan 12, 2026" for the calendar day on which the record was saved. */
export const formatDay = (value) => dayFormat.format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
