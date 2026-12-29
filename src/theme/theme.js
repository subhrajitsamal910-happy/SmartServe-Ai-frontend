import { useSyncExternalStore } from "react";

const KEY = "smartserve.theme";
const listeners = new Set();
const isTheme = (value) => value === "light" || value === "dark";

function read() {
  try {
    const saved = localStorage.getItem(KEY);
    return isTheme(saved) ? saved : null;
  } catch {
    return null; // blocked storage: the choice lasts until the page is reloaded
  }
}

let chosen = read();
let pageDefault = "light";

const current = () => chosen ?? pageDefault;

function apply() {
  document.documentElement.dataset.theme = current();
  listeners.forEach((listener) => listener());
}

window.addEventListener("storage", (event) => {
  if (event.key !== KEY && event.key !== null) return;
  chosen = read();
  apply();
});

/** Until someone chooses a theme, each page shows the one it was designed in. */
export function setPageDefault(theme) {
  pageDefault = theme;
  apply();
}

export function toggleTheme() {
  chosen = current() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(KEY, chosen);
  } catch {
    // See read().
  }
  apply();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useTheme = () => useSyncExternalStore(subscribe, current);
