import { useRef, useState } from "react";
import useProviderFilters from "../hooks/useProviderFilters";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

/** Provider search box. The header and the toolbar share one query. */
export default function ProviderSearch({ label, placeholder, className }) {
  const { filters, update } = useProviderFilters();
  // While typing, the box shows its own text, including spaces that are trimmed from the query.
  const [draft, setDraft] = useState(null);
  const inputRef = useRef(null);
  const text = draft ?? filters.query;

  const change = (value) => {
    setDraft(value);
    update({ query: value.trim() }, { replace: true });
  };

  return (
    <div className={className} role="search">
      <Icon name="search" size={18} />
      <input
        ref={inputRef}
        type="text"
        value={text}
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        onChange={(event) => change(event.target.value)}
        onBlur={() => setDraft(null)}
        onKeyDown={(event) => event.key === "Escape" && change("")}
      />
      {text && (
        <button
          type="button"
          className={s.searchClear}
          aria-label="Clear search"
          onClick={() => {
            change("");
            inputRef.current.focus();
          }}
        >
          <Icon name="close" size={15} />
        </button>
      )}
    </div>
  );
}
