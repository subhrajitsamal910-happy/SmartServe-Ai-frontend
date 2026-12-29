import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

/** Search box plus optional select, shared by every list panel. */
export default function ListControls({ query, onQuery, label, select }) {
  return (
    <div className={s.controls}>
      <div className={s.controlSearch}>
        <Icon name="search" size={17} />
        <input
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={label}
          aria-label={label}
        />
      </div>
      {select && (
        <select
          className={s.select}
          value={select.value}
          onChange={(event) => select.onChange(event.target.value)}
          aria-label={select.label}
        >
          {select.options.map(({ value, label: text }) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
