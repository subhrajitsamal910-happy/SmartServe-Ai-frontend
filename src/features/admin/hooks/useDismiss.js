import { useEffect, useRef } from "react";

/** Closes a dropdown on Escape or on a press outside of the returned ref. */
export default function useDismiss(open, onClose) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) closeRef.current();
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      closeRef.current();
      ref.current?.querySelector("[aria-expanded]")?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return ref;
}
