import { useEffect, useRef, useState } from "react";

const DELAY = 250;

/** Search text shared by the header and the Manage Bookings toolbar. `applied` follows after a short pause. */
export default function useBookingQuery() {
  const [text, setText] = useState("");
  const [applied, setApplied] = useState("");
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = (value) => {
    clearTimeout(timer.current);
    setText(value);
    setApplied(value.trim());
  };
  const change = (value) => {
    if (!value.trim()) {
      apply(value);
      return;
    }
    clearTimeout(timer.current);
    setText(value);
    timer.current = setTimeout(() => setApplied(value.trim()), DELAY);
  };
  return { text, applied, change, apply };
}
