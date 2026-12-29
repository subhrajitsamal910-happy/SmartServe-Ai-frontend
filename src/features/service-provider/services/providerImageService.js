// Pictures uploaded by the provider, kept in this browser's IndexedDB.
// A service only stores the picture's ID, which changes with every upload.

const STORE = "images";
const temporary = new Map(); // pictures that could not be stored

function request(mode, makeRequest) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open("smartserve.provider", 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      let transaction;
      let pending;
      try {
        transaction = db.transaction(STORE, mode);
        pending = makeRequest(transaction.objectStore(STORE));
      } catch (error) {
        db.close();
        reject(error);
        return;
      }
      transaction.oncomplete = () => {
        db.close();
        resolve(pending.result);
      };
      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    };
  });
}

export const hasTemporaryImages = () => temporary.size > 0;

/** Stores a picture and returns its ID. When it cannot be stored it is kept until the next reload, or refused if `strict`. */
export async function saveImage(blob, { strict = false } = {}) {
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    await request("readwrite", (store) => store.put(blob, id));
  } catch {
    if (strict) throw new Error("This browser could not store the picture. Free some space and try again.");
    temporary.set(id, blob);
  }
  return id;
}

export async function getImage(id) {
  if (temporary.has(id)) return temporary.get(id);
  try {
    return (await request("readonly", (store) => store.get(id))) ?? null;
  } catch {
    return null;
  }
}

export async function deleteImage(id) {
  if (!id || temporary.delete(id)) return;
  try {
    await request("readwrite", (store) => store.delete(id));
  } catch {
    // An unused picture that stays behind does no harm.
  }
}
