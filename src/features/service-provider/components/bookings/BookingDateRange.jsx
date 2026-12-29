import { useState } from "react";
import Icon from "../../../admin/components/Icon";
import useDismiss from "../../../admin/hooks/useDismiss";
import { parseDay, shortDate } from "../../utils/providerSchedule";
import p from "../../styles/ProviderLayout.module.css";
import b from "../../styles/ManageBookings.module.css";

const describe = ({ from, to }) => {
  if (!from) return "Select Date Range";
  const year = to.slice(0, 4);
  return from === to ? `${shortDate(from)}, ${year}` : `${shortDate(from)} – ${shortDate(to)}, ${year}`;
};

/** Service dates to show; both ends are included. `range` is { from, to }, empty when there is none. */
export default function BookingDateRange({ range, onChange }) {
  const [draft, setDraft] = useState(null); // open while there is a draft
  const [error, setError] = useState("");
  const open = draft !== null;
  const close = () => {
    setDraft(null);
    setError("");
  };
  const ref = useDismiss(open, close);
  const finish = (next) => {
    close();
    ref.current.querySelector("[aria-expanded]").focus();
    if (next) onChange(next);
  };

  const apply = (event) => {
    event.preventDefault();
    if (!parseDay(draft.from) || !parseDay(draft.to)) setError("Choose a start and an end date.");
    else if (draft.from > draft.to) setError("The end date must not be before the start date.");
    else finish(draft);
  };

  const dateField = (name, label) => (
    <div className={p.field}>
      <label htmlFor={`booking-${name}`}>{label}</label>
      <input
        id={`booking-${name}`}
        type="date"
        autoFocus={name === "from"}
        value={draft[name]}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "booking-dates-error" : undefined}
        onChange={(event) => {
          setDraft({ ...draft, [name]: event.target.value });
          setError("");
        }}
      />
    </div>
  );

  return (
    <div className={`${p.menuWrap} ${b.dates}`} ref={ref}>
      <button type="button" className={b.control} aria-expanded={open} aria-label={`Service dates: ${range.from ? describe(range) : "any"}`} onClick={() => (open ? close() : setDraft(range))}>
        <Icon name="calendar" size={18} /> <span>{describe(range)}</span> <Icon name="chevron" size={16} />
      </button>
      {open && (
        <form className={`${p.popover} ${b.dateForm}`} aria-label="Service dates" noValidate onSubmit={apply}>
          {dateField("from", "Start date")}
          {dateField("to", "End date")}
          {error && <p id="booking-dates-error" className={p.error} role="alert">{error}</p>}
          <div className={p.buttons}>
            <button type="button" className={p.textButton} onClick={() => finish({ from: "", to: "" })}>Clear</button>
            <button type="button" className={p.secondary} onClick={() => finish()}>Cancel</button>
            <button type="submit" className={p.primary}>Apply</button>
          </div>
        </form>
      )}
    </div>
  );
}
