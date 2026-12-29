let lastIndex = 0; // place of the row used last, for when it left the list while its window was open

/**
 * Call before a booking changes or its window closes, and call the result afterwards.
 * When the focused button is gone by then, focus moves to the open window, else to the
 * booking's row or the one that took its place, else to the table heading.
 */
export function keepBookingFocus(id) {
  const rows = () => [...document.querySelectorAll("[data-booking]")];
  const index = rows().findIndex((row) => row.dataset.booking === id);
  if (index >= 0) lastIndex = index;
  return () =>
    setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      const list = rows();
      const target =
        [...document.querySelectorAll("dialog[open]")].at(-1) ??
        list.find((row) => row.dataset.booking === id) ??
        list[Math.min(lastIndex, list.length - 1)];
      const element = target ? target.querySelector("button:not(:disabled)") : document.querySelector("[data-bookings-heading]");
      element?.focus();
    }, 50);
}
