import { useRef, useState } from "react";
import useCategoryFilters from "../hooks/useCategoryFilters";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

/** Search box for the categories list. The header and the table share one query. */
export default function CategorySearch({ label, className }) {
  const { filters, update } = useCategoryFilters();
  // While typing, the box shows its own text so fast typing never waits for the URL.
  const [draft, setDraft] = useState(null);
  const inputRef = useRef(null);
  const text = draft ?? filters.query;

  const change = (value) => {
    setDraft(value);
    update({ q: value.trim() }, { replace: true });
  };

  return (
    <div className={className} role="search" aria-label={label}>
      <Icon name="search" size={18} />
      <input
        ref={inputRef}
        type="text"
        value={text}
        placeholder="Search categories..."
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
