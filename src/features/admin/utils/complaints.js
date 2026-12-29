import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } from "../data/complaintData.js";

const DAY = 86_400_000;
export const PAGE_SIZE = 5;

/** Matches names, IDs (with or without #), category and issue. */
export function matchesQuery(complaint, query) {
  const text = [
    complaint.id, complaint.customerName, complaint.customerId, complaint.providerName,
    complaint.providerId, complaint.category, complaint.issue,
  ].join(" ").toLowerCase();
  const words = query.toLowerCase().replaceAll("#", "").split(/\s+/).filter(Boolean);
  return words.every((word) => text.includes(word));
}

export const matchesFilters = (complaint, { query, status, category }) =>
  (!status || complaint.status === status) &&
  (!category || complaint.category === category) &&
  matchesQuery(complaint, query);

/** List state kept in the URL, so reload, Back and Forward restore it. */
export function readFilters(params) {
  const known = (value, options) => (options.includes(value) ? value : "");
  return {
    query: params.get("q") ?? "",
    status: known(params.get("status"), COMPLAINT_STATUSES),
    category: known(params.get("category"), COMPLAINT_CATEGORIES),
    page: Math.max(1, Number.parseInt(params.get("page"), 10) || 1),
  };
}

export function countBy(complaints, field, keys) {
  const counts = Object.fromEntries(keys.map((key) => [key, 0]));
  for (const complaint of complaints) counts[complaint[field]] = (counts[complaint[field]] ?? 0) + 1;
  return counts;
}

/** Mean days from creation to resolution, or null when nothing qualifies. */
export function averageResolution(complaints) {
  const days = complaints
    .filter((complaint) => complaint.status === "Resolved")
    .map((complaint) => (Date.parse(complaint.resolvedAt) - Date.parse(complaint.createdAt)) / DAY)
    .filter((value) => Number.isFinite(value) && value >= 0);
  if (days.length === 0) return { average: null, count: 0 };
  return { average: days.reduce((sum, value) => sum + value, 0) / days.length, count: days.length };
}

export const formatDays = (average) => (average === null ? "—" : `${average.toFixed(1)} days`);

/** Page numbers to show; null marks a gap: 1 2 3 … 9 */
export function pageWindow(current, total) {
  const wanted = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 2) wanted.add(3);
  if (current >= total - 1) wanted.add(total - 2);
  const pages = [...wanted].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  return pages.flatMap((page, index) => {
    const missing = index === 0 ? 0 : page - pages[index - 1] - 1;
    if (missing === 0) return [page];
    return missing === 1 ? [page - 1, page] : [null, page];
  });
}
