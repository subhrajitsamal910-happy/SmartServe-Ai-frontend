import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../admin/components/Icon";
import { BOOKINGS_ROUTE } from "../data/navigation";
import { useProviderSchedule, useProviderUi } from "../hooks/useProviderSchedule";
import { saveDays } from "../services/providerScheduleService";
import {
  addDays, dayKey, dayOf, dayRows, formatSlot, longDate, lostBookings, plural, shortDate, slotProblem, weekdayName, weekOf,
} from "../utils/providerSchedule";
import Modal from "./Modal";
import SlotEditor from "./SlotEditor";
import p from "../styles/ProviderLayout.module.css";
import c from "../styles/ActiveServices.module.css";

/** Chooses days that receive a copy of `day`, and shows what each copy replaces. */
function CopyPanel({ date, day, today, view, bookings, onCopy, onClose }) {
  const [picked, setPicked] = useState([]);
  const week = weekOf(date);
  const targets = [...week, ...week.map((item) => addDays(item, 7))].filter((item) => item !== date && item >= today);
  const blocked = (target) => lostBookings(bookings, today, target, dayOf(view, target), day)[0];
  const replaced = picked.filter((target) => Object.keys(dayOf(view, target)).length > 0);

  return (
    <fieldset className={c.copy}>
      <legend>Copy {weekdayName(date)}’s hours to</legend>
      <div className={c.targets}>
        {targets.map((target) => {
          const booking = blocked(target);
          const count = Object.keys(dayOf(view, target)).length;
          return (
            <label key={target} className={p.check}>
              <input
                type="checkbox"
                disabled={Boolean(booking)}
                checked={picked.includes(target)}
                onChange={(event) => setPicked(event.target.checked ? [...picked, target] : picked.filter((item) => item !== target))}
              />
              <span>
                <strong>{weekdayName(target).slice(0, 3)}, {shortDate(target)}</strong>
                <small>{booking ? `Keeps booking #${booking.id}` : count > 0 ? `Replaces ${plural(count, "service")}` : "Empty"}</small>
              </span>
            </label>
          );
        })}
      </div>
      {replaced.length > 0 && <p className={p.note}>Existing hours on {replaced.map(shortDate).join(", ")} will be replaced.</p>}
      <div className={p.buttons}>
        <button type="button" className={p.secondary} onClick={onClose}>Cancel copy</button>
        <button type="button" className={p.primary} disabled={picked.length === 0} onClick={() => onCopy(picked)}>
          {replaced.length > 0 ? "Replace and copy" : "Copy"}{picked.length > 0 && ` to ${plural(picked.length, "day")}`}
        </button>
      </div>
    </fieldset>
  );
}

function DayEditor({ date, day, services, onChange }) {
  const [adding, setAdding] = useState("");
  const missing = services.filter((service) => !day[service.id]);
  const rows = services.filter((service) => day[service.id]);
  return (
    <div className={c.dayEditor}>
      {rows.length === 0 && <p className={p.muted}>Day off. Add a service to open this day.</p>}
      {rows.map(({ id, name }) => {
        const problem = slotProblem(day[id].slots);
        return (
          <div key={id} className={c.editorRow}>
            <div className={p.rowBetween}>
              <strong>{name}{day[id].status === "paused" && " (paused)"}</strong>
              <button
                type="button"
                className={p.textButton}
                aria-label={`Remove ${name} from ${weekdayName(date)}`}
                onClick={() => onChange(Object.fromEntries(Object.entries(day).filter(([key]) => key !== id)))}
              >
                Remove
              </button>
            </div>
            <SlotEditor slots={day[id].slots} label={`${name} on ${weekdayName(date)}`} onChange={(slots) => onChange({ ...day, [id]: { ...day[id], slots } })} />
            {problem && <p className={p.error} role="alert">{problem}</p>}
          </div>
        );
      })}
      {missing.length > 0 && (
        <div className={c.addRow}>
          <select aria-label={`Service to add on ${weekdayName(date)}`} value={adding} onChange={(event) => setAdding(event.target.value)}>
            <option value="">Add a service…</option>
            {missing.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
          </select>
          <button
            type="button"
            className={p.secondary}
            disabled={!missing.some((service) => service.id === adding)}
            onClick={() => {
              onChange({ ...day, [adding]: { status: "available", slots: [{ start: "09:00", end: "12:00" }] } });
              setAdding("");
            }}
          >
            <Icon name="plus" size={16} /> Add
          </button>
        </div>
      )}
    </div>
  );
}

/** Week editor. Every change is a draft until Save. `onDate` keeps the page on the same day. */
export default function ScheduleDialog({ date, onDate, onClose }) {
  const state = useProviderSchedule();
  const { showToast } = useProviderUi();
  const { today, services, bookings, settings, profile } = state;
  const [draft, setDraft] = useState({}); // date -> { before, after }
  const [copying, setCopying] = useState(false);
  const [error, setError] = useState(null);

  const view = { ...state, schedule: { ...state.schedule, ...Object.fromEntries(Object.entries(draft).map(([day, { after }]) => [day, after])) } };
  const change = (edits) => {
    setError(null);
    setDraft((current) => ({
      ...current,
      ...Object.fromEntries(Object.entries(edits).map(([day, after]) => [day, { before: current[day]?.before ?? dayOf(state, day), after }])),
    }));
  };
  const go = (day) => {
    setCopying(false);
    onDate(day);
  };

  const changes = Object.entries(draft)
    .map(([day, edit]) => ({ date: day, ...edit }))
    .filter(({ before, after }) => dayKey(before) !== dayKey(after))
    .sort((a, b) => a.date.localeCompare(b.date));
  const invalid = changes.some(({ after }) => Object.values(after).some((entry) => slotProblem(entry.slots)));

  const save = () => {
    try {
      saveDays(changes);
      showToast(`Schedule saved for ${plural(changes.length, "day")}.`);
      onClose();
    } catch (problem) {
      setError(problem);
    }
  };

  const week = weekOf(date);
  const day = dayOf(view, date);

  return (
    <Modal
      title="Manage Schedule"
      icon="clock"
      size="drawer"
      keepOnBackdrop
      onClose={onClose}
      footer={
        <>
          <p className={p.muted} role="status">
            {changes.length === 0 ? "No changes yet" : `Changes: ${changes.map((item) => shortDate(item.date)).join(", ")}`}
          </p>
          <button type="button" className={p.secondary} onClick={onClose}>Cancel</button>
          <button type="button" className={p.primary} disabled={changes.length === 0 || invalid} onClick={save}>Save schedule</button>
        </>
      }
    >
      <div className={c.weekNav}>
        <button type="button" className={p.iconButton} aria-label="Previous week" onClick={() => go(addDays(date, -7))}><Icon name="arrowLeft" size={18} /></button>
        <strong aria-live="polite">{shortDate(week[0])} – {longDate(week[6]).slice(5)}</strong>
        <button type="button" className={p.iconButton} aria-label="Next week" onClick={() => go(addDays(date, 7))}><Icon name="arrowRight" size={18} /></button>
        <button type="button" className={p.secondary} disabled={date === today} onClick={() => go(today)}>{profile.clock ? "Return to demo week" : "Today"}</button>
      </div>

      {error && (
        <p className={p.error} role="alert">
          {error.message} {error.conflictDate && <Link to={`${BOOKINGS_ROUTE}?date=${error.conflictDate}`}>Open Manage Bookings</Link>}
        </p>
      )}

      <ul className={c.days}>
        {week.map((item) => {
          const rows = dayRows(view, item);
          const open = item === date;
          return (
            <li key={item} data-open={open || undefined}>
              <button type="button" aria-expanded={open} onClick={() => go(item)}>
                <strong>{weekdayName(item)}</strong>
                <span>{shortDate(item)}</span>
                <small>
                  {rows.length === 0 ? "Day off" : rows.map((row) => `${row.service.name} ${row.slots.map((slot) => formatSlot(slot, settings.hours)).join(", ")}`).join(" · ")}
                </small>
              </button>
              {open && item < today && <p className={`${p.muted} ${c.dayEditor}`}>Past days cannot be changed.</p>}
              {open && item >= today && (
                <>
                  <DayEditor date={item} day={day} services={services} onChange={(after) => change({ [item]: after })} />
                  {rows.length > 0 && !copying && (
                    <div className={`${p.buttons} ${c.dayActions}`}>
                      <button type="button" className={p.secondary} onClick={() => setCopying(true)}><Icon name="copy" size={16} /> Copy to other days</button>
                      <button type="button" className={p.danger} onClick={() => change({ [item]: {} })}>Mark day off</button>
                    </div>
                  )}
                  {rows.length > 0 && copying && (
                    <CopyPanel
                      date={item}
                      day={day}
                      today={today}
                      view={view}
                      bookings={bookings}
                      onClose={() => setCopying(false)}
                      onCopy={(targets) => {
                        change(Object.fromEntries(targets.map((target) => [target, structuredClone(day)])));
                        setCopying(false);
                      }}
                    />
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
