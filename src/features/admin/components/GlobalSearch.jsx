import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LOGOUT_ITEM, NAV_ITEMS, PROFILE_ITEM } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import useDismiss from "../hooks/useDismiss";
import { matchesQuery } from "../utils/complaints";
import { ENTITIES, matches } from "../utils/entities";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

const MAX_RESULTS = 8;

function findResults(data, query) {
  if (!query.trim()) return [];
  const pages = [...NAV_ITEMS, PROFILE_ITEM, LOGOUT_ITEM]
    .filter((item) => matches({ label: item.label }, query))
    .map((item) => ({ key: item.label, title: item.label, meta: "Menu", icon: item.icon, to: item.to, panel: item.panel }));

  const records = Object.entries(ENTITIES).flatMap(([entity, config]) =>
    data[entity]
      .filter((record) => matches(record, query))
      .map((record) => ({
        key: record.id,
        title: config.name(record),
        meta: `${config.singular} · ${config.summary(record)}`,
        icon: config.icon,
        record: { entity, id: record.id },
      })),
  );

  const complaints = data.complaints
    .filter((record) => matchesQuery(record, query))
    .map((record) => ({
      key: record.id,
      title: record.issue,
      meta: `Complaint · ${record.id} · ${record.customerName}`,
      icon: "headset",
      record: { entity: "complaints", id: record.id },
    }));

  // Best matches first: titles that start with the text, then titles that contain it.
  const text = query.trim().toLowerCase();
  const rank = ({ title }) => {
    const position = title.toLowerCase().indexOf(text);
    return position === 0 ? 0 : position > 0 ? 1 : 2;
  };
  return [...pages, ...records, ...complaints].sort((a, b) => rank(a) - rank(b)).slice(0, MAX_RESULTS);
}

export default function GlobalSearch() {
  const { data, openPanel, openRecord } = useDashboard();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const results = useMemo(() => findResults(data, query), [data, query]);
  const showList = open && query.trim() !== "";
  const wrapperRef = useDismiss(showList, () => setOpen(false));

  const select = (result) => {
    setQuery("");
    setOpen(false);
    if (result.to) {
      navigate(result.to);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (result.record) {
      openRecord(result.record);
    } else {
      openPanel(result.panel);
    }
  };

  const onKeyDown = (event) => {
    if (!showList || results.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(results[active]);
    }
  };

  return (
    <div className={s.search} ref={wrapperRef}>
      <Icon name="search" size={19} />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search the dashboard"
        aria-expanded={showList}
        aria-controls="admin-search-results"
        aria-autocomplete="list"
        aria-activedescendant={showList && results.length > 0 ? `admin-search-${active}` : undefined}
        autoComplete="off"
        placeholder="Search anything..."
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {query && (
        <button
          type="button"
          className={s.searchClear}
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            inputRef.current.focus();
          }}
        >
          <Icon name="close" size={15} />
        </button>
      )}
      {showList && (
        <div className={`${s.dropdown} ${s.searchResults}`}>
          {results.length === 0 && (
            <p className={s.empty} role="status">
              No results for “{query.trim()}”.
            </p>
          )}
          <ul id="admin-search-results" role="listbox" aria-label="Search results">
            {results.map((result, index) => (
              <li
                key={result.key}
                id={`admin-search-${index}`}
                role="option"
                aria-selected={index === active}
                className={index === active ? s.optionActive : ""}
                onPointerMove={() => setActive(index)}
                onClick={() => select(result)}
              >
                <Icon name={result.icon} size={18} />
                <span>
                  <strong>{result.title}</strong>
                  <small>{result.meta}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
