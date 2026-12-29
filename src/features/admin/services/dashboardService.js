// Data access for the admin dashboard.
//
// Every function is async and is the ONLY place that touches storage, so each
// body can later be replaced by a call through src/services/api/apiClient.js
// without changing any component.

import { addCategories } from "../data/categoryData";
import { createSeedState, ORIGINAL_PROVIDERS, SERVICE_CATEGORIES } from "../data/dashboardData";
import { deleteCategoryImage, hasTemporaryImages, saveCategoryImage } from "./categoryImageService";
import { getProfile, recordAdminAction } from "./profileService";
import { expandPayments } from "../data/paymentData";
import { indiaDay, upgradeProviders } from "../data/providerData";
import { addApplications, adminApplication } from "../data/verificationData";
import { cleanText, countLabel, localTimestamp, sameName } from "../utils/categories";
import { blockingFiles } from "../utils/verification";

export const STORAGE_KEY = "smartserve.admin.dashboard.v1";

let memoryState = null; // holds changes that localStorage could not store

/** Adds what newer pages need to a state saved before they existed. Runs once per state. */
function upgrade(state) {
  // An empty category list is valid: every category may have been deleted.
  const hasCategories = Boolean(state.categoriesVersion) && Array.isArray(state.categories);
  if (state.providerListVersion && state.applicationsVersion && hasCategories) return state;
  if (!state.providerListVersion) upgradeProviders(state, ORIGINAL_PROVIDERS);
  if (!state.applicationsVersion) addApplications(state);
  if (!hasCategories) addCategories(state, SERVICE_CATEGORIES);
  return write(state);
}

function read() {
  if (memoryState) return upgrade(structuredClone(memoryState));
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.providers) && Array.isArray(saved.monthly)) {
      return upgrade(saved);
    }
  } catch {
    // Blocked storage or unreadable data: fall through to the seed.
  }
  return upgrade(structuredClone(createSeedState()));
}

function write(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    memoryState = null;
  } catch {
    // Storage full or blocked: changes last until the page is refreshed.
    memoryState = structuredClone(state);
  }
  return state;
}

/** True while changes exist only in this tab and will be lost on reload. */
export const isTemporary = () => memoryState !== null || hasTemporaryImages();

/** Error carrying the form field it belongs to. */
function fieldError(field, message) {
  return Object.assign(new Error(message), { field });
}

function nextId(records, prefix) {
  const highest = Math.max(0, ...records.map((r) => Number(r.id.slice(prefix.length)) || 0));
  return `${prefix}${highest + 1}`;
}

function logActivity(state, type, title, description, entity, id) {
  const entry = {
    id: nextId(state.activities, "AC"),
    type,
    title,
    description,
    time: Date.now(),
    ref: { entity, id },
  };
  state.activities = [entry, ...state.activities];
  recordAdminAction();
}

function notify(state, type, title, message, entity, id) {
  if (!state.settings[type]) return; // switched off in Settings
  const entry = {
    id: nextId(state.notifications, "NT"),
    type,
    title,
    message,
    time: Date.now(),
    read: false,
    ref: { entity, id },
  };
  state.notifications = [entry, ...state.notifications];
}

function findRecord(records, id) {
  const record = records.find((item) => item.id === id);
  if (!record) throw new Error("This record no longer exists.");
  return record;
}

/** Deleted providers stay in the store, so bookings and history keep their record. */
const isListed = (provider) => !provider.archivedAt;

function findProvider(state, id) {
  return findRecord(state.providers.filter(isListed), id);
}

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/* ---------- Reads ---------- */

export async function getDashboardStats() {
  const { totals, growth, monthly, providers } = read();
  return {
    customers: { value: totals.customers, growth: growth.customers },
    providers: { value: providers.filter(isListed).length, growth: growth.providers },
    bookings: { value: sum(monthly, "bookings"), growth: growth.bookings },
    revenue: { value: sum(monthly, "revenue"), growth: growth.revenue },
  };
}

export async function getPlatformOverview() {
  return read().monthly;
}

export async function getRecentActivities() {
  return read().activities;
}

export async function getNotifications() {
  return read().notifications;
}

export async function getTopServices() {
  return [...read().services].sort((a, b) => b.bookings - a.bookings);
}

export async function getCategories() {
  return read().categories;
}

export async function getPlatformStats() {
  return read().platformStats;
}

export async function getCustomers() {
  return read().customers;
}

export async function getProviders() {
  return read().providers.filter(isListed);
}

/** Growth against the previous period, or null when there is nothing to compare with. */
export async function getProviderTrends() {
  return read().providerTrends ?? null;
}

export async function getBookings() {
  return read().bookings;
}

// ==========================================
// GET ALL PAYMENT TRANSACTIONS
// ==========================================

export async function getPayments() {
  const state = read();

  // Generate additional demo payments
  // only when loading for the first time

  if (!state.paymentListVersion) {

    state.payments = expandPayments(
      state.payments,
      state.bookings
    );

    // Prevent duplicate data generation

    state.paymentListVersion = 1;

    // Save payment records in LocalStorage

    write(state);
  }

  // Return all available payment records

  return state.payments;
}

export async function getSettings() {
  return read().settings;
}

/* ---------- Writes ---------- */

/** New links need an active category; a form in another tab may offer an old one. */
function checkCategory(state, name) {
  if (state.categories.some((category) => category.name === name && category.status === "Active")) return;
  throw fieldError("category", "This category is no longer available. Choose another one.");
}

function checkDuplicates(state, input, ownId) {
  const others = state.providers.filter((p) => isListed(p) && p.id !== ownId);
  if (others.some((p) => same(p.email, input.email))) {
    throw fieldError("email", "A provider with this email already exists.");
  }
  if (others.some((p) => p.mobile === input.mobile)) {
    throw fieldError("mobile", "A provider with this mobile number already exists.");
  }
}

export async function addProvider(input) {
  const state = read();
  checkCategory(state, input.category);
  checkDuplicates(state, input);
  const id = nextId(state.providers, "PR");
  const provider = {
    ...input,
    id,
    status: "Pending",
    joinedOn: indiaDay(),
    rating: null,
    reviews: 0,
    application: adminApplication(id, new Date().toISOString()),
  };
  state.providers = [provider, ...state.providers];
  logActivity(state, "provider", "New provider registered", provider.name, "providers", provider.id);
  notify(state, "provider", "Verification requested", `${provider.name} is waiting for approval.`, "providers", provider.id);
  write(state);
  return provider;
}

/** Saves edited details. `version` is the version the form was opened with. */
export async function updateProvider(id, input, version = 0) {
  const state = read();
  const provider = findProvider(state, id);
  if ((provider.version ?? 0) !== version) {
    throw new Error("This provider was changed in another tab. Load the latest details before saving.");
  }
  if (input.category !== provider.category) checkCategory(state, input.category);
  checkDuplicates(state, input, id);
  // Bookings refer to providers by name, so a rename has to follow through.
  const sharesName = state.providers.some((p) => p.id !== id && p.name === provider.name);
  if (input.name !== provider.name && !sharesName) {
    for (const booking of state.bookings) {
      if (booking.provider === provider.name) booking.provider = input.name;
    }
  }
  const { name, email, mobile, category, service, services, city, address, experience } = input;
  Object.assign(provider, { name, email, mobile, category, service, services, city, address, experience });
  provider.version = version + 1;
  logActivity(state, "provider", "Provider details updated", provider.name, "providers", id);
  write(state);
  return provider;
}

// Allowed status changes and how each one appears in the activity history.
// "Verified" is shown as "Approved".
const PROVIDER_CHANGES = {
  Pending: { Verified: "Provider verified", Rejected: "Provider rejected" },
  Rejected: { Verified: "Provider verified" },
  Verified: { Suspended: "Provider suspended" },
  Suspended: { Verified: "Provider reactivated" },
};

const shownStatus = (status) => (status === "Verified" ? "approved" : status.toLowerCase());

/**
 * Stops an action that was chosen for a record that has changed since.
 * `version` and `applicationId` are optional and also catch edits and resubmissions.
 */
function checkStatus(provider, from, version, applicationId) {
  if (from && provider.status !== from) {
    throw new Error(`${provider.name} is already ${shownStatus(provider.status)}. It was changed in another tab.`);
  }
  if (
    (version !== undefined && version !== (provider.version ?? 0)) ||
    (applicationId && applicationId !== provider.application?.id)
  ) {
    throw new Error(`The details of ${provider.name} changed in another tab. Review the latest version first.`);
  }
}

/** The one place where a provider's status changes, for every admin page. */
function changeStatus(state, id, status, { reason = "", notes = "", from, version, applicationId, reviewer } = {}) {
  const provider = findProvider(state, id);
  checkStatus(provider, from, version, applicationId);
  const title = PROVIDER_CHANGES[provider.status]?.[status];
  if (!title) throw new Error(`${provider.name} is ${shownStatus(provider.status)} and cannot be changed to ${shownStatus(status)}.`);
  if (status === "Verified" && provider.status !== "Suspended") {
    const blocking = blockingFiles(provider).map((file) => file.label);
    if (blocking.length > 0) {
      throw new Error(`${provider.name} cannot be approved, because these files cannot be checked: ${blocking.join(", ")}.`);
    }
  }
  provider.statusHistory = [
    ...(provider.statusHistory ?? []),
    {
      from: provider.status,
      to: status,
      at: new Date().toISOString(),
      reason: reason.trim(),
      ...(notes.trim() && { notes: notes.trim() }),
      by: reviewer,
    },
  ];
  provider.status = status;
  provider.version = (provider.version ?? 0) + 1;
  logActivity(state, "verification", title, provider.name, "providers", id);
  return provider;
}

export async function setProviderStatus(id, status, options) {
  const reviewer = (await getProfile()).name;
  const state = read(); // read last, so the check below uses the latest record
  const provider = changeStatus(state, id, status, { ...options, reviewer });
  write(state);
  return provider;
}

/** Approves several pending providers and reports the ones that could not be changed. */
export async function approveProviders(ids) {
  const reviewer = (await getProfile()).name;
  const state = read();
  const failed = [];
  for (const id of ids) {
    try {
      changeStatus(state, id, "Verified", { from: "Pending", reviewer });
    } catch (error) {
      failed.push({ id, message: error.message });
    }
  }
  if (failed.length < ids.length) write(state);
  return { approved: ids.length - failed.length, failed };
}

/** Removes a provider from every list. The record itself is archived, not erased. */
export async function deleteProvider(id, from) {
  const state = read();
  const provider = findProvider(state, id);
  checkStatus(provider, from);
  const active = state.bookings.filter(
    (item) => item.provider === provider.name && (item.status === "Pending" || item.status === "Confirmed"),
  );
  if (active.length > 0) {
    throw new Error(`${provider.name} still has ${active.length} active ${active.length === 1 ? "booking" : "bookings"}. Complete or cancel first.`);
  }
  provider.archivedAt = new Date().toISOString();
  logActivity(state, "provider", "Provider deleted", provider.name, "providers", id);
  write(state);
  return provider;
}

export async function addService(input) {
  const state = read();
  checkCategory(state, input.category);
  if (state.services.some((s) => same(s.name, input.name))) {
    throw fieldError("name", "A service with this name already exists.");
  }
  const service = { ...input, id: nextId(state.services, "SV"), bookings: 0 };
  state.services = [...state.services, service];
  logActivity(state, "service", "New service added", service.name, "services", service.id);
  notify(state, "service", "Service added", `${service.name} was added to ${service.category}.`, "services", service.id);
  write(state);
  return service;
}

export async function setServiceStatus(id, status) {
  const state = read();
  const service = findRecord(state.services, id);
  service.status = status;
  logActivity(state, "service", status === "Active" ? "Service activated" : "Service deactivated", service.name, "services", id);
  write(state);
  return service;
}

/* Service categories. Services and providers refer to a category by its name. */

function checkCategoryName(state, name, ownId) {
  if (state.categories.some((category) => category.id !== ownId && sameName(category.name, name))) {
    throw fieldError("name", "A category with this name already exists.");
  }
}

/** Finds a category and stops an action chosen for a version that has changed since. */
function findCategory(state, id, version) {
  const category = state.categories.find((item) => item.id === id);
  if (!category) throw new Error("This category was deleted in another tab.");
  if ((category.version ?? 0) !== version) {
    throw new Error("This category was changed in another tab. Check the latest details first.");
  }
  return category;
}

/** Removes a picture that is no longer used, unless the saved data may still refer to it. */
async function releaseImage(imageId) {
  if (memoryState === null) await deleteCategoryImage(imageId);
}

/** `image` is a Blob for a new upload. */
export async function addCategory({ name, description, status, image }) {
  const input = { name: cleanText(name), description: cleanText(description), status };
  checkCategoryName(read(), input.name);
  const imageId = image ? await saveCategoryImage(image) : "";
  const state = read(); // read again, because storing the picture takes time
  try {
    checkCategoryName(state, input.name);
  } catch (error) {
    await deleteCategoryImage(imageId);
    throw error;
  }
  state.lastCategoryNumber += 1; // numbers of deleted categories are never used again
  const now = localTimestamp();
  const category = { ...input, id: `CT${state.lastCategoryNumber}`, imageKey: "", imageId, createdAt: now, updatedAt: now, version: 0 };
  state.categories = [...state.categories, category];
  logActivity(state, "service", "New category added", category.name, "categories", category.id);
  write(state);
  return category;
}

/** `image` is a Blob for a new picture, null to remove it and undefined to keep it. */
export async function updateCategory(id, { name, description, status, image }, version = 0) {
  const input = { name: cleanText(name), description: cleanText(description), status };
  const check = (state) => {
    const category = findCategory(state, id, version);
    checkCategoryName(state, input.name, id);
    return category;
  };
  check(read());
  const imageId = image ? await saveCategoryImage(image) : "";
  const state = read();
  let category;
  try {
    category = check(state);
  } catch (error) {
    await deleteCategoryImage(imageId);
    throw error;
  }
  if (input.name !== category.name) {
    for (const service of state.services) {
      if (service.category === category.name) service.category = input.name;
    }
    for (const provider of state.providers) {
      if (provider.category !== category.name) continue;
      provider.category = input.name;
      provider.version = (provider.version ?? 0) + 1; // an open edit form must not restore the old name
    }
  }
  const previousImage = category.imageId;
  Object.assign(category, input, { updatedAt: localTimestamp(), version: version + 1 });
  if (image !== undefined) Object.assign(category, { imageKey: "", imageId });
  logActivity(state, "service", "Category updated", category.name, "categories", id);
  write(state);
  if (image !== undefined) await releaseImage(previousImage);
  return category;
}

export async function setCategoryStatus(id, status, version = 0) {
  const state = read();
  const category = findCategory(state, id, version);
  Object.assign(category, { status, updatedAt: localTimestamp(), version: version + 1 });
  logActivity(state, "service", status === "Active" ? "Category activated" : "Category deactivated", category.name, "categories", id);
  write(state);
  return category;
}

/** Deletes a category that nothing refers to. Linked records are never removed. */
export async function deleteCategory(id, version = 0) {
  const state = read();
  const category = findCategory(state, id, version);
  const linked = (records) => records.filter((record) => record.category === category.name).length;
  const services = linked(state.services);
  const providers = linked(state.providers.filter(isListed));
  if (services + providers > 0) {
    throw new Error(`${category.name} is used by ${countLabel(services, "service")} and ${countLabel(providers, "provider")}, so it cannot be deleted.`);
  }
  state.categories = state.categories.filter((item) => item.id !== id);
  logActivity(state, "service", "Category deleted", category.name, "categories", id);
  write(state);
  await releaseImage(category.imageId);
  return category;
}

/** Cancelled bookings stop counting towards totals, the chart and rankings. */
export async function setBookingStatus(id, status) {
  const state = read();
  const booking = findRecord(state.bookings, id);
  if (booking.status === "Cancelled" || booking.status === "Completed") {
    throw new Error(`This booking is already ${booking.status.toLowerCase()}.`);
  }
  booking.status = status;
  if (status === "Cancelled") {
    const service = state.services.find((s) => s.name === booking.service);
    const month = state.monthly.find((m) => m.month === booking.date.slice(0, 7));
    if (service) service.bookings -= 1;
    if (month) month.bookings -= 1;
  }
  const title = `Booking ${status.toLowerCase()}`;
  logActivity(state, "booking", title, `Booking ID #${id}`, "bookings", id);
  notify(state, "booking", title, `${booking.service} for ${booking.customer}.`, "bookings", id);
  write(state);
  return booking;
}

/** Adds a complaint change to the activity feed and, optionally, the bell. */
export function recordComplaintEvent(complaint, title, withNotification = false) {
  const state = read();
  logActivity(state, "complaint", title, complaint.issue, "complaints", complaint.id);
  if (withNotification) {
    notify(state, "complaint", title, `${complaint.id} from ${complaint.customerName}.`, "complaints", complaint.id);
  }
  write(state);
}

// The dashboard once held three sample complaints of its own. Each sample that
// was never edited is replaced by the matching record of the complaints list.
const LEGACY_SAMPLES = {
  CM302: { status: "Open", id: "CMP001", description: "Regarding service quality", message: "Priya Das reported: Water leakage again." },
  CM301: { status: "In Progress", id: "CMP003", description: "Delayed response", message: "CMP003 is being reviewed." },
  CM300: { status: "Resolved" },
};

/** Removes the old complaints from the dashboard state and returns the edited ones. */
export function takeLegacyComplaints() {
  const state = read();
  if (!state.complaints) return [];
  const edited = state.complaints.filter((item) => LEGACY_SAMPLES[item.id]?.status !== item.status);
  const editedIds = new Set(edited.map((item) => item.id));

  for (const entry of [...state.activities, ...state.notifications]) {
    const sample = LEGACY_SAMPLES[entry.ref.id];
    if (entry.ref.entity !== "complaints" || !sample?.id || editedIds.has(entry.ref.id)) continue;
    entry.ref.id = sample.id;
    if ("message" in entry) entry.message = sample.message;
    else entry.description = sample.description;
  }

  const converted = edited.map((item) => {
    const events = state.activities.filter((entry) => entry.ref.id === item.id).map((entry) => entry.time);
    if (events.length === 0) events.push(Date.now()); // its activity entries were already trimmed
    const booking = state.bookings.find((entry) => entry.id === item.bookingId);
    const provider = state.providers.find((entry) => entry.name === booking?.provider);
    const customer = state.customers.find((entry) => entry.name === item.customer);
    const updatedAt = new Date(Math.max(...events)).toISOString();
    const status = item.status === "Open" ? "Pending" : item.status;
    return {
      id: item.id,
      customerId: customer?.id ?? "",
      customerName: item.customer,
      portrait: null,
      customerEmail: customer?.email ?? "",
      providerName: booking?.provider ?? "Unknown provider",
      providerId: provider?.id ?? "",
      category: booking?.service === "Electrical Service" ? "Electrical" : (booking?.service ?? ""),
      issue: item.subject,
      description: item.description,
      status,
      priority: "Medium",
      createdAt: new Date(Math.min(...events)).toISOString(),
      resolvedAt: status === "Resolved" ? updatedAt : null,
      unread: false,
      replies: [],
      history: [{ from: LEGACY_SAMPLES[item.id]?.status === "Open" ? "Pending" : "In Progress", to: status, at: updatedAt, note: item.notes }],
    };
  });

  delete state.complaints;
  write(state);
  return converted;
}

export async function markNotificationAsRead(id) {
  const state = read();
  findRecord(state.notifications, id).read = true;
  write(state);
}

export async function markAllNotificationsAsRead() {
  const state = read();
  state.notifications.forEach((item) => {
    item.read = true;
  });
  write(state);
}

export async function updateSettings(settings) {
  const state = read();
  state.settings = settings;
  write(state);
}

export async function resetDashboard() {
  write(createSeedState());
}
