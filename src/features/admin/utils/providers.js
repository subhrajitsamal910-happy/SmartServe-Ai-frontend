import { SERVICE_CATEGORIES } from "../data/dashboardData.js";

export const PAGE_SIZE = 5;
export const PROVIDER_STATUSES = ["Approved", "Pending", "Suspended", "Rejected"];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "rating", label: "Highest Rated" },
  { value: "name", label: "Name A–Z" },
];

/** The store calls an approved provider "Verified". */
export const statusLabel = (status) => (status === "Verified" ? "Approved" : status);

export const providerServices = (provider) =>
  provider.services?.length ? provider.services : [provider.service].filter(Boolean);

/** "Plumbing Service" becomes "Plumbing"; "Car Service" stays, because "Car" is not a category. */
export function serviceLabel(name) {
  const short = name.replace(/ Service$/, "");
  return SERVICE_CATEGORIES.includes(short) ? short : name;
}

export const serviceSummary = (provider) => providerServices(provider).map(serviceLabel).join(", ");

/** Every category a provider works in, found through their services. */
export function providerCategories(provider, services) {
  const found = providerServices(provider).map((name) => services.find((service) => service.name === name)?.category);
  return [...new Set([provider.category, ...found])].filter(Boolean);
}

export function countStatuses(providers) {
  const counts = Object.fromEntries(PROVIDER_STATUSES.map((status) => [status, 0]));
  for (const { status } of providers) counts[statusLabel(status)] = (counts[statusLabel(status)] ?? 0) + 1;
  return counts;
}

/** Digits of a typed or pasted phone number without +91 or 0, or "" when it is not one. */
function phoneDigits(query) {
  if (!/^[\d\s()+-]+$/.test(query)) return "";
  const digits = query.replace(/\D/g, "");
  if (query.trim().startsWith("+") || digits.length > 10) return digits.replace(/^(91|0)/, "");
  return digits;
}

export function matchesSearch(provider, query) {
  const phone = phoneDigits(query);
  if (phone.length >= 3 && provider.mobile.includes(phone)) return true;
  const text = `${provider.name} ${provider.email} ${provider.id}`.toLowerCase();
  const words = query.toLowerCase().replaceAll("#", "").split(/\s+/).filter(Boolean);
  return words.every((word) => text.includes(word));
}

// Records without a date or rating come last. Ties keep the order of the store, newest first.
const byDate = (a, b) => (b.joinedOn ?? "").localeCompare(a.joinedOn ?? "");
const SORTS = {
  newest: byDate,
  rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1) || b.reviews - a.reviews,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function selectProviders(providers, { query, status, category, sort }, services) {
  const rows = providers.filter(
    (provider) =>
      (!status || statusLabel(provider.status) === status) &&
      (!category || providerCategories(provider, services).includes(category)) &&
      matchesSearch(provider, query),
  );
  if (sort !== "oldest") return rows.sort(SORTS[sort]);
  const dated = rows.filter((row) => row.joinedOn).sort(byDate).reverse();
  return [...dated, ...rows.filter((row) => !row.joinedOn)];
}

export const activeBookings = (provider, bookings) =>
  bookings.filter((item) => item.provider === provider.name && ["Pending", "Confirmed"].includes(item.status));
