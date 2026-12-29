import { useRef, useState } from "react";

import usePaymentFilters from "../hooks/usePaymentFilters";

import Icon from "./Icon";

import s from "../styles/AdminDashboard.module.css";

export default function PaymentSearch() {
  // Access payment filters

  const { filters, update } = usePaymentFilters();

  // Input reference

  const input = useRef(null);

  // Store search text while typing

  const [draft, setDraft] = useState(null);

  // Get current search value

  const text = draft ?? filters.q;

  // Handle real-time search

  const change = (q) => {
    setDraft(q);

    update(
      { q },
      { replace: true }
    );
  };

  return (
    <div
      role="search"
      className={s.search}
    >
      {/* Search Icon */}

      <Icon
        name="search"
        size={19}
      />

      {/* Search Input */}

      <input
        ref={input}
        type="text"
        aria-label="Search transactions"
        placeholder="Search transactions..."
        value={text}
        autoComplete="off"
        onBlur={() => setDraft(null)}
        onChange={(event) =>
          change(event.target.value)
        }
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            change("");
          }
        }}
      />

      {/* Clear Search Button */}

      {text && (
        <button
          type="button"
          className={s.searchClear}
          aria-label="Clear search"
          onClick={() => {
            change("");
            input.current.focus();
          }}
        >
          <Icon
            name="close"
            size={16}
          />
        </button>
      )}
    </div>
  );
}