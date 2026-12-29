// Admin profile, demo preferences and profile photo.
//
// Demo only: everything stays in this browser. Replace these async functions
// with API calls to connect a backend. Nothing here reads or writes sessions,
// tokens, passwords or permissions.

const LEGACY_DASHBOARD_KEY = "smartserve.admin.dashboard.v1";

// There is no login session yet. Use the signed-in user's ID here once there
// is one, so that each account keeps its own profile, preferences and photo.
export const ACCOUNT_ID = "demo-admin";

export const PROFILE_STORAGE_KEY = `smartserve.admin.profile.v1.${ACCOUNT_ID}`;

const EDITABLE_FIELDS = ["name", "email", "mobile", "address", "bio"];

const createSeed = () => ({
  profile: {
    name: "Admin Kumar",
    email: "admin@smartserve.ai",
    mobile: "9876543210",
    address: "Bhubaneswar, Odisha, India",
    bio: "Platform Administrator for Smart Serve AI. Dedicated to providing the best service experience.",
    role: "Super Admin",
    joinedOn: "2025-01-01T00:00:00",
    lastLogin: "2026-12-28T10:24:00",
    status: "Active",
  },
  preferences: { twoFactor: true, emailNotifications: true },
  activity: {
    lastActivity: "2026-12-28T10:24:00",
    // Running total of admin actions; the last point is the current total.
    points: [12100, 12260, 12440, 12310, 12530, 12500, 12620, 12580],
  },
});

/* ---------- Profile and preferences (localStorage) ---------- */

let memoryState = null; // used when localStorage is unavailable

/** Name, email and mobile saved by the dashboard before this page existed. */
function readLegacyProfile() {
  const legacy = JSON.parse(localStorage.getItem(LEGACY_DASHBOARD_KEY))?.profile;
  if (!legacy || legacy.email === "admin@example.com") return {}; // untouched sample
  return { name: legacy.name, email: legacy.email, mobile: legacy.mobile };
}

function read() {
  if (memoryState) return memoryState;
  const state = createSeed();
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY));
    if (saved?.profile && saved.preferences && saved.activity?.points?.length) return saved;
    Object.assign(state.profile, readLegacyProfile());
  } catch {
    // Blocked storage or unreadable data: use the demo profile.
  }
  write(state);
  return state;
}

/** Returns false when the change could only be kept until the page reloads. */
function write(state) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(state));
    memoryState = null;
    return true;
  } catch {
    memoryState = state;
    return false;
  }
}

function addAction(state) {
  const { points } = state.activity;
  points[points.length - 1] += 1;
  state.activity.lastActivity = new Date().toISOString();
}

export async function getProfile() {
  return read().profile;
}

export async function getPreferences() {
  return read().preferences;
}

export async function getAccountActivity() {
  const { points, lastActivity } = read().activity;
  return { points, lastActivity, total: points.at(-1) };
}

/** Saves the editable display fields only; role, dates and status never change. */
export async function updateProfile(changes) {
  const state = read();
  for (const field of EDITABLE_FIELDS) {
    if (field in changes) state.profile[field] = changes[field];
  }
  addAction(state);
  return { persisted: write(state) };
}

export async function updatePreference(name, enabled) {
  const state = read();
  state.preferences[name] = enabled;
  return { persisted: write(state) };
}

/** Counts an action made elsewhere in the admin area. */
export function recordAdminAction() {
  const state = read();
  addAction(state);
  write(state);
}

/* ---------- Photo (IndexedDB, which can hold images) ---------- */

const PHOTO_DB = "smartserve.admin";
const PHOTO_STORE = "photos";

let memoryPhoto; // set only when IndexedDB could not be used

export function photoRequest(mode, makeRequest) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(PHOTO_DB, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(PHOTO_STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const transaction = db.transaction(PHOTO_STORE, mode);
      const request = makeRequest(transaction.objectStore(PHOTO_STORE));
      transaction.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    };
  });
}

async function changePhoto(makeRequest, fallback) {
  let persisted = true;
  try {
    await photoRequest("readwrite", makeRequest);
    memoryPhoto = undefined;
  } catch {
    memoryPhoto = fallback;
    persisted = false;
  }
  return { persisted };
}

/** The saved photo as a Blob, or null for the default picture. */
export async function getPhoto() {
  if (memoryPhoto !== undefined) return memoryPhoto;
  try {
    return (await photoRequest("readonly", (store) => store.get(ACCOUNT_ID))) ?? null;
  } catch {
    return null;
  }
}

export async function savePhoto(blob) {
  const result = await changePhoto((store) => store.put(blob, ACCOUNT_ID), blob);
  recordAdminAction();
  return result;
}

export async function resetPhoto() {
  const result = await changePhoto((store) => store.delete(ACCOUNT_ID), null);
  recordAdminAction();
  return result;
}

/** Restores the demo profile, preferences and default photo. */
export async function resetProfile() {
  await changePhoto((store) => store.delete(ACCOUNT_ID), null);
  write(createSeed());
}
