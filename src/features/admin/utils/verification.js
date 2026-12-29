import { DOCUMENT_TYPES, submittedDay } from "../data/verificationData";
import { matchesSearch, providerCategories, statusLabel } from "./providers";

export const PAGE_SIZE = 3;
export const QUEUES = ["Pending", "Approved", "Rejected"];

/** What to tell a reviewer when a file cannot be shown. */
export const FILE_STATES = {
  available: { label: "Available" },
  missing: { label: "Missing", message: "This file was not submitted." },
  expired: { label: "Access expired", message: "Access to this file has expired. Ask the provider to submit it again." },
  denied: { label: "No access", message: "You do not have permission to open this file." },
  unsupported: { label: "Unsupported format", message: "This file format cannot be previewed here." },
  failed: { label: "Failed to load", message: "The file could not be loaded." },
};

/** Every document type with its state, in a fixed order. */
export const applicationFiles = (provider) =>
  DOCUMENT_TYPES.map((item) => ({ ...item, state: provider.application?.documents?.[item.type] ?? "missing" }));

export const submittedFiles = (provider) => applicationFiles(provider).filter((file) => file.state !== "missing");

/** Entered by an administrator, so there was never a document submission. */
export const isAdminEntry = (provider) => !provider.application || provider.application.source === "admin";

/** Required files that a reviewer cannot check, which prevents approval. */
export const blockingFiles = (provider) =>
  isAdminEntry(provider) ? [] : applicationFiles(provider).filter((file) => file.state !== "available");

/** The latest approval or rejection. Suspending an account is not a decision about the application. */
export const latestDecision = (provider) =>
  provider.statusHistory?.findLast((entry) => entry.from === "Pending" || entry.from === "Rejected") ?? null;

const time = (provider) => Date.parse(provider.application?.submittedAt) || 0;

export function selectApplications(providers, { query, status, category, from, to, sort }, services) {
  const rows = providers.filter((provider) => {
    const day = submittedDay(provider);
    return (
      statusLabel(provider.status) === status &&
      (!category || providerCategories(provider, services).includes(category)) &&
      (!from || (day && day >= from)) &&
      (!to || (day && day <= to)) &&
      matchesSearch(provider, query)
    );
  });
  const direction = sort === "oldest" ? 1 : -1;
  // Applications without a recorded time come last in both orders.
  return rows.sort((a, b) => (time(a) && time(b) ? direction * (time(a) - time(b)) : time(b) - time(a)));
}
