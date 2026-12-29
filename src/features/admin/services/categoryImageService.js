// Uploaded category pictures, kept in the browser's image store (IndexedDB).
// A category only stores the picture's ID, which changes with every upload.

import { photoRequest } from "./profileService";

const PREFIX = "category:";
const temporary = new Map(); // pictures that IndexedDB could not store

/** Pictures that will be lost on reload. */
export const hasTemporaryImages = () => temporary.size > 0;

export async function saveCategoryImage(blob) {
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    await photoRequest("readwrite", (store) => store.put(blob, PREFIX + id));
  } catch {
    temporary.set(id, blob);
  }
  return id;
}

/** The picture as a Blob, or null when it is not available. */
export async function getCategoryImage(id) {
  if (temporary.has(id)) return temporary.get(id);
  try {
    return (await photoRequest("readonly", (store) => store.get(PREFIX + id))) ?? null;
  } catch {
    return null;
  }
}

export async function deleteCategoryImage(id) {
  if (!id || temporary.delete(id)) return;
  try {
    await photoRequest("readwrite", (store) => store.delete(PREFIX + id));
  } catch {
    // An unused picture that stays behind does no harm.
  }
}

export async function resetCategoryImages() {
  temporary.clear();
  try {
    await photoRequest("readwrite", (store) => store.delete(IDBKeyRange.bound(PREFIX, `${PREFIX}\uffff`)));
  } catch {
    // Nothing was stored.
  }
}
