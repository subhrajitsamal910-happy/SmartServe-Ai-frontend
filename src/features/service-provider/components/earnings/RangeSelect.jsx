import { useState } from "react";
import Icon from "../../../admin/components/Icon";
import useDismiss from "../../../admin/hooks/useDismiss";
import { RANGES, rangeProblem } from "../../utils/earningsMetrics";
import p from "../../styles/ProviderLayout.module.css";
import e from "../../styles/ProviderEarnings.module.css";

export default function RangeSelect({ range, today, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(null); // { from, to } while custom dates are being chosen
  const [error, setError] = useState("");
  const close = () => {
    setOpen(false);
    setDraft(null);
    setError("");
  };
  const ref = useDismiss(open, close);
  const finish = (...choice) => {
    close();
    ref.current.querySelector("[aria-expanded]").focus();
    if (choice.length > 0) onChange(...choice);
  };

  const apply = (event) => {
    event.preventDefault();
    const problem = rangeProblem(draft.from, draft.to, today);
    if (problem) setError(problem);
    else finish("custom", draft);
  };

  const dateField = (name, label) => (
    <div className={p.field}>
      <label htmlFor={`range-${name}`}>{label}</label>
      <input
        id={`range-${name}`}
        type="date"
        max={today}
        autoFocus={name === "from"}
        value={draft[name]}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "range-error" : undefined}
        onChange={(event) => {
          setDraft({ ...draft, [name]: event.target.value });
          setError("");
        }}
      />
    </div>
  );

  return (
    <div className={p.menuWrap} ref={ref}>
      <button type="button" className={e.rangeButton} aria-expanded={open} aria-label={`Date range: ${range.label}`} onClick={() => (open ? close() : setOpen(true))}>
        {range.label} <Icon name="chevron" size={16} />
      </button>
      {open && !draft && (
        <ul className={`${p.popover} ${e.rangeMenu}`} aria-label="Date ranges">
          {RANGES.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={id === range.id}
                onClick={() => (id === "custom" ? setDraft({ from: range.from, to: range.to }) : finish(id))}
              >
                {label} {id === range.id && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
      {draft && (
        <form className={`${p.popover} ${e.rangeForm}`} aria-label="Custom range" noValidate onSubmit={apply}>
          {dateField("from", "Start date")}
          {dateField("to", "End date")}
          {error && <p id="range-error" className={p.error} role="alert">{error}</p>}
          <div className={p.buttons}>
            <button type="button" className={p.textButton} onClick={() => finish("7d")}>Reset</button>
            <button type="button" className={p.secondary} onClick={() => finish()}>Cancel</button>
            <button type="submit" className={p.primary}>Apply</button>
          </div>
        </form>
      )}
    </div>
  );
}
