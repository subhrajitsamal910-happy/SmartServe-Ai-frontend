// The provider's services, schedule, bookings and preferences.
//
// Demo only: everything stays in this browser, separate from the admin data.
// This is the only file that touches the provider's storage key, so it can
// later be replaced by API calls.

import { createReferenceState } from "../data/demoBookings";
import { createEarningsHistory } from "../data/earningsDemo";
import { completeProfile } from "../data/profileDemo";
import { createDemoState } from "../data/providerScheduleDemo";
import { normalizeStatus, TRANSITIONS } from "../utils/bookingSelectors";
import {
  cleanText, currentDay, dayKey, dayOf, longDate, lostBookings, overlaps, parseDay, sameName, slotProblem, sortSlots,
} from "../utils/providerSchedule";
import { deleteImage, hasTemporaryImages, saveImage } from "./providerImageService";

// There is no login session yet, so Settings switches between two demo accounts.
// Use the signed-in provider's ID here once there is one. Every account has its own data.
const ACCOUNTS = { "demo-rohit": createDemoState, "demo-reference": createReferenceState };
export const MAIN_ACCOUNT = "demo-rohit";
export const REFERENCE_ACCOUNT = "demo-reference";
const ACCOUNT_KEY = "smartserve.provider.account";

function savedAccount() {
  try {
    const id = localStorage.getItem(ACCOUNT_KEY);
    if (Object.hasOwn(ACCOUNTS, id ?? "")) return id;
  } catch {
    // Blocked storage: use the main account.
  }
  return MAIN_ACCOUNT;
}

let accountId = savedAccount();
const storageKey = () => `smartserve.provider.v1.${accountId}`;

let memoryState = null; // holds changes that localStorage could not store
let snapshot = null; // what components see; replaced on every change
const listeners = new Set();

const isValid = (state) =>
  Boolean(state?.profile?.name && state.schedule && state.settings) &&
  [state.services, state.bookings, state.notifications].every(Array.isArray);

function write(state) {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(state));
    memoryState = null;
  } catch {
    memoryState = state;
  }
}

function read() {
  if (memoryState) return structuredClone(memoryState);
  let raw = null;
  try {
    raw = localStorage.getItem(storageKey());
    const saved = JSON.parse(raw);
    if (isValid(saved)) {
      for (const booking of saved.bookings) booking.status = normalizeStatus(booking.status);
      saved.profile = completeProfile(saved.profile);
      return saved;
    }
    // Keep unreadable data instead of overwriting it.
    if (raw) localStorage.setItem(`${storageKey()}.unreadable`, raw);
  } catch {
    // Blocked storage or unreadable data: use the demo account.
  }
  const state = ACCOUNTS[accountId]();
  write(state);
  return state;
}

function publish(state) {
  snapshot = { ...state, account: accountId, today: currentDay(state.profile), temporary: memoryState !== null || hasTemporaryImages() };
  listeners.forEach((listener) => listener());
}

export function getSnapshot() {
  if (!snapshot) publish(read());
  return snapshot;
}

function openAccount(id) {
  accountId = id;
  memoryState = null;
  publish(read());
}

/** Opens another demo account, in every tab. The data of both accounts is kept. */
export function switchAccount(id) {
  try {
    localStorage.setItem(ACCOUNT_KEY, id);
  } catch {
    // Blocked storage: the choice lasts until the next reload.
  }
  openAccount(id);
}

function onStorage(event) {
  if (event.key === ACCOUNT_KEY || event.key === null) {
    const id = savedAccount();
    if (id !== accountId) {
      openAccount(id);
      return;
    }
  }
  // A null key means that the whole storage was cleared.
  if ((event.key === storageKey() || event.key === null) && !memoryState) publish(read());
}

export function subscribe(listener) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Applies one change to the latest saved data. Nothing is saved when `change` throws. */
function commit(change) {
  const state = read();
  const result = change(state, currentDay(state.profile));
  write(state);
  publish(state);
  return result;
}

/** Like commit, but it fails when the browser cannot store the change, so that nothing is lost unnoticed. */
function commitStored(change) {
  const state = read();
  const result = change(state);
  try {
    localStorage.setItem(storageKey(), JSON.stringify(state));
  } catch {
    throw new Error("This browser could not store your changes. Free some space and try again.");
  }
  memoryState = null;
  publish(state);
  return result;
}

/** Forgets the account's data in memory after signing out. Saved data stays. */
export function forgetSession() {
  memoryState = null;
  snapshot = null;
}

const fieldError = (field, message) => Object.assign(new Error(message), { field });
const STALE = "These details changed in another tab. Close this window and open it again to see the latest version.";

function findService(state, id) {
  const service = state.services.find((item) => item.id === id);
  if (!service) throw new Error("This service no longer exists.");
  return service;
}

/** The one place where a day's hours change. */
function applyDay(state, today, date, next) {
  if (!parseDay(date)) throw fieldError("date", "Choose a valid date.");
  if (date < today) throw fieldError("date", "Past days cannot be changed.");
  const day = {};
  for (const [id, { status, slots }] of Object.entries(next)) {
    const { name } = findService(state, id);
    const problem = slotProblem(slots);
    if (problem) throw fieldError("slots", `${name}, ${longDate(date)}: ${problem}`);
    day[id] = { status, slots: sortSlots(slots) };
  }
  const lost = lostBookings(state.bookings, today, date, dayOf(state, date), day);
  if (lost.length > 0) {
    const list = lost.map((booking) => `#${booking.id} (${booking.serviceName})`).join(", ");
    throw Object.assign(new Error(`${longDate(date)} has a confirmed appointment outside the new hours: ${list}.`), { conflictDate: date });
  }
  state.schedule[date] = day;
}

/* ---------- Schedule ---------- */

/** Saves several days together. `before` is the day as it was when editing started. */
export function saveDays(changes) {
  commit((state, today) => {
    for (const { date, before, after } of changes) {
      if (dayKey(dayOf(state, date)) !== dayKey(before)) throw new Error(`${longDate(date)}: ${STALE}`);
      applyDay(state, today, date, after);
    }
  });
}

/** Pauses or resumes one service on one day. Hours, bookings and other days stay the same. */
export function setAvailability(date, serviceId, status) {
  commit((state, today) => {
    const day = dayOf(state, date);
    if (!day[serviceId]) throw new Error("This service is no longer scheduled on this day.");
    applyDay(state, today, date, { ...day, [serviceId]: { ...day[serviceId], status } });
  });
}

/* ---------- Services ---------- */

const toDetails = ({ name, category, description, location }) => ({
  name: cleanText(name), category, description: cleanText(description), location: cleanText(location),
});

function checkName(state, name, ownId) {
  if (state.services.some((service) => service.id !== ownId && sameName(service.name, name))) {
    throw fieldError("name", "You already have a service with this name.");
  }
}

/** Runs `change(state, today, imageId)` after storing a new picture, and removes the picture again on failure. */
async function commitWithImage(image, change) {
  const imageId = image ? await saveImage(image) : "";
  try {
    return commit((state, today) => change(state, today, imageId));
  } catch (error) {
    await deleteImage(imageId);
    throw error;
  }
}

function scheduleOn(state, today, date, serviceId, entry) {
  const day = dayOf(state, date);
  if (day[serviceId]) throw fieldError("serviceId", "This service is already scheduled on this date. Edit its hours instead.");
  applyDay(state, today, date, { ...day, [serviceId]: entry });
}

export async function scheduleService(serviceId, date, entry) {
  return commit((state, today) => {
    scheduleOn(state, today, date, serviceId, entry);
    return findService(state, serviceId);
  });
}

/** Adds a new offering and its first day. `image` is a Blob or undefined. */
export function createService(details, image, date, entry) {
  return commitWithImage(image, (state, today, imageId) => {
    const input = toDetails(details);
    checkName(state, input.name);
    state.lastServiceNumber += 1;
    const service = { ...input, id: `SRV${state.lastServiceNumber}`, rating: null, reviews: 0, imageKey: "", imageId };
    state.services.push(service);
    scheduleOn(state, today, date, service.id, entry);
    return service;
  });
}

/**
 * Saves an edited service. `opened` is the record the form was filled from.
 * `hours`, when given, is { date, before, entry } and changes that day only.
 * `image` is a Blob for a new picture, null to remove it, undefined to keep it.
 */
export async function updateService(opened, details, image, hours) {
  let replaced = "";
  const saved = await commitWithImage(image, (state, today, imageId) => {
    const service = findService(state, opened.id);
    if (JSON.stringify(service) !== JSON.stringify(opened)) throw new Error(STALE);
    const input = toDetails(details);
    checkName(state, input.name, service.id);
    if (hours) {
      const day = dayOf(state, hours.date);
      if (JSON.stringify(day[service.id]) !== JSON.stringify(hours.before)) throw new Error(STALE);
      applyDay(state, today, hours.date, { ...day, [service.id]: hours.entry });
    }
    Object.assign(service, input);
    if (image !== undefined) {
      replaced = service.imageId;
      Object.assign(service, { imageKey: "", imageId });
    }
    return service;
  });
  if (!memoryState) await deleteImage(replaced); // unsaved changes may still need the old picture after a reload
  return saved;
}

/* ---------- Bookings ---------- */

/** Lets only one tab at a time change bookings, where the browser supports it. */
const withLock = (task) => (navigator.locks ? navigator.locks.request(`${storageKey()}.bookings`, task) : task());

/**
 * Accepts, rejects or completes a booking. `seen` is the record the person was looking at:
 * nothing is saved when the booking has changed since then.
 */
export async function changeBooking(seen, action, reason = "") {
  const { from, to } = TRANSITIONS[action];
  try {
    await withLock(() =>
      commit((state, today) => {
        const booking = state.bookings.find((item) => item.id === seen.id);
        if (!booking) throw new Error("This booking no longer exists.");
        if (booking.status !== from || (booking.revision ?? 0) !== (seen.revision ?? 0)) {
          throw new Error("This booking was changed in another tab, so nothing was saved.");
        }
        if (action === "accept") {
          const clash = state.bookings.find(
            (item) => item.id !== booking.id && item.date === booking.date && ["Confirmed", "Completed"].includes(item.status) && overlaps(item, booking),
          );
          if (clash) throw new Error(`You already have booking #${clash.id} at this time.`);
        }
        booking.status = to;
        booking.revision = (booking.revision ?? 0) + 1;
        if (action === "reject") Object.assign(booking, { cancelledOn: today, cancelReason: cleanText(reason) });
        // Finished work is not paid work: Earnings lists it as pending.
        if (action === "complete") Object.assign(booking, { completedOn: today, payment: "Pending" });
      }),
    );
  } catch (error) {
    publish(read()); // show the latest version
    throw error;
  }
}

/* ---------- Account ---------- */

/** Marks one notification, or all of them when no ID is given. */
export function markRead(id, read = true) {
  commit((state) => {
    for (const item of state.notifications) if (!id || item.id === id) item.read = read;
  });
}

/** Saves edited details. `revision` is the version that was edited; a newer one is never overwritten. */
export function updateProfile(changes, revision) {
  commitStored(({ profile }) => {
    if (profile.revision !== revision) throw new Error("Your profile was changed in another tab, so nothing was saved.");
    Object.assign(profile, changes, { revision: revision + 1 });
    profile.location = [profile.city, profile.state].filter(Boolean).join(", "); // suggested for new services
  });
}

const PROFILE_IMAGES = { avatar: "avatarId", banner: "bannerId" };

/** Replaces the profile photo or the business banner. On failure the previous picture stays. */
export async function saveProfileImage(kind, blob) {
  const field = PROFILE_IMAGES[kind];
  const imageId = await saveImage(blob, { strict: true });
  let replaced = "";
  try {
    commitStored(({ profile }) => {
      replaced = profile[field];
      profile[field] = imageId;
    });
  } catch (error) {
    await deleteImage(imageId);
    throw error;
  }
  await deleteImage(replaced);
}

export function saveSettings(changes) {
  commit((state) => Object.assign(state.settings, changes));
}

/** Adds the demo bookings of earlier weeks that are missing. Everything already saved stays as it is. */
export function addSampleHistory() {
  commit((state) => {
    const { bookings, schedule } = createEarningsHistory();
    const known = new Set(state.bookings.map((booking) => booking.id));
    state.bookings.unshift(...bookings.filter((booking) => !known.has(booking.id)));
    state.schedule = { ...schedule, ...state.schedule };
  });
}

export async function restoreDemo() {
  const { services, profile } = read();
  const images = [...services.map((service) => service.imageId), profile.avatarId, profile.bannerId];
  commit((state) => {
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, ACCOUNTS[accountId]());
  });
  if (!memoryState) await Promise.all(images.map(deleteImage));
}
