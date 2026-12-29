import { useState } from "react";
import { useProviderSchedule, useProviderUi } from "../hooks/useProviderSchedule";
import { saveDays } from "../services/providerScheduleService";
import { dayKey, dayOf, dayRows, formatSlot, isUpcoming, longDate, plural } from "../utils/providerSchedule";
import Modal from "./Modal";
import p from "../styles/ProviderLayout.module.css";

/** Switches for every service of one day, saved together. */
export default function AvailabilityDialog({ date, onClose, onAdd }) {
  const state = useProviderSchedule();
  const { showToast } = useProviderUi();
  const [before] = useState(dayOf(state, date));
  const [draft, setDraft] = useState(before);
  const [error, setError] = useState("");
  const rows = dayRows({ ...state, schedule: { [date]: draft } }, date);
  const active = rows.filter((row) => row.status === "available").length;

  const set = (ids, status) =>
    setDraft({ ...draft, ...Object.fromEntries(ids.map((id) => [id, { ...draft[id], status }])) });
  const affected = state.bookings.filter(
    (booking) => booking.date === date && isUpcoming(booking, state.today) &&
      draft[booking.serviceId]?.status === "paused" && before[booking.serviceId]?.status === "available",
  ).length;

  const save = () => {
    try {
      saveDays([{ date, before, after: draft }]);
      showToast(`Availability saved for ${longDate(date)}.`);
      onClose();
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <Modal
      title="Update Availability"
      icon="calendar"
      keepOnBackdrop
      onClose={onClose}
      footer={
        <>
          <button type="button" className={p.secondary} onClick={onClose}>Cancel</button>
          {rows.length > 0 ? (
            <button type="button" className={p.primary} disabled={dayKey(draft) === dayKey(before)} onClick={save}>Save</button>
          ) : (
            <button type="button" className={p.primary} onClick={onAdd}>Add New Service</button>
          )}
        </>
      }
    >
      <p className={p.muted}>Changes apply to {longDate(date)} only.</p>
      {rows.length === 0 ? (
        <p className={p.empty}>No services are scheduled for this day.</p>
      ) : (
        <ul className={p.switches}>
          <li>
            <label className={p.check}>
              <input
                type="checkbox"
                role="switch"
                checked={active === rows.length}
                onChange={(event) => set(rows.map((row) => row.service.id), event.target.checked ? "available" : "paused")}
              />
              <span><strong>All services</strong><small>{active} of {rows.length} available</small></span>
            </label>
          </li>
          {rows.map(({ service, slots, status }) => (
            <li key={service.id}>
              <label className={p.check}>
                <input
                  type="checkbox"
                  role="switch"
                  checked={status === "available"}
                  onChange={(event) => set([service.id], event.target.checked ? "available" : "paused")}
                />
                <span><strong>{service.name}</strong><small>{slots.map((slot) => formatSlot(slot, state.settings.hours)).join(", ")}</small></span>
              </label>
              <span className={p.pill} data-tone={status}>{status === "available" ? "Available" : "Paused"}</span>
            </li>
          ))}
        </ul>
      )}
      {affected > 0 && <p className={p.note}>{plural(affected, "upcoming booking")} will stay in place. Pausing does not cancel appointments.</p>}
      {error && <p className={p.error} role="alert">{error}</p>}
    </Modal>
  );
}
