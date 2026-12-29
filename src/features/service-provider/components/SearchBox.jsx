import { useId, useRef, useState } from "react";
import Icon from "../../admin/components/Icon";
import useDismiss from "../../admin/hooks/useDismiss";
import p from "../styles/ProviderLayout.module.css";

const MAX_RESULTS = 7;

/**
 * Header search with a list of suggestions.
 * `find(query)` returns [{ key, title, detail, pill, tone }] and `onSelect` gets the chosen one.
 */
export default function SearchBox({ label, placeholder, noun, find, onSelect }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const listId = useId();
  const searching = open && query.trim() !== "";
  const wrapper = useDismiss(searching, () => setOpen(false));
  const matches = searching ? find(query) : [];
  const results = matches.slice(0, MAX_RESULTS);
  const current = Math.min(active, results.length - 1);

  const select = (result) => {
    setOpen(false);
    input.current.focus(); // the details window returns focus here
    onSelect(result);
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape" && !searching) setQuery("");
    if (!searching || results.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(results[current]);
    }
  };

  return (
    <div className={p.search} ref={wrapper} role="search">
      <Icon name="search" size={20} />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label={label}
        aria-expanded={searching}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={results.length > 0 ? `${listId}-${current}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setActive(0)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {query && (
        <button
          type="button"
          className={p.clear}
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            input.current.focus();
          }}
        >
          <Icon name="close" size={15} />
        </button>
      )}
      {searching && (
        <div className={p.popover}>
          {results.length === 0 && <p className={p.empty} role="status">No {noun} match “{query.trim()}”.</p>}
          <ul id={listId} role="listbox" aria-label={`Matching ${noun}`}>
            {results.map((result, index) => (
              <li
                key={result.key}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === current}
                onPointerMove={() => setActive(index)}
                onClick={() => select(result)}
              >
                <span><strong>{result.title}</strong><small>{result.detail}</small></span>
                <span className={p.pill} data-tone={result.tone}>{result.pill}</span>
              </li>
            ))}
          </ul>
          {matches.length > results.length && (
            <p className={p.moreResults}>{matches.length - results.length} more. Type more to narrow the list.</p>
          )}
        </div>
      )}
    </div>
  );
}
