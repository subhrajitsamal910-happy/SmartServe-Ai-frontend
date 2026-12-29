import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import hero from "../../../assets/images/provider/active-services/provider-hero.webp";
import Icon from "../../admin/components/Icon";
import ActiveServiceRow from "../components/ActiveServiceRow";
import AvailabilityDialog from "../components/AvailabilityDialog";
import { ConfirmModal } from "../components/Modal";
import ProviderDaySummary from "../components/ProviderDaySummary";
import ScheduleDialog from "../components/ScheduleDialog";
import ServiceDetails from "../components/ServiceDetails";
import { AddServiceDialog, EditServiceDialog } from "../components/ServiceForm";
import ServiceWeek from "../components/ServiceWeek";
import { useProviderSchedule, useProviderUi } from "../hooks/useProviderSchedule";
import { setAvailability } from "../services/providerScheduleService";
import { dayState, daySummary, isUpcoming, parseDay, plural, shortDate, weekdayName } from "../utils/providerSchedule";
import c from "../styles/ActiveServices.module.css";

function Banner() {
  return (
    <section className={c.hero}>
      <span className={c.heroIcon} aria-hidden="true"><Icon name="calendar" size={74} /><i><Icon name="check" size={20} /></i></span>
      <div className={c.heroCopy}>
        <h1>Active Services</h1>
        <p>Manage your availability and services day-wise</p>
      </div>
      <img src={hero} alt="" width="600" height="400" />
      <span className={c.heroCheck} aria-hidden="true"><Icon name="check" size={24} /></span>
    </section>
  );
}

export default function ActiveServices() {
  const state = useProviderSchedule();
  const { showToast } = useProviderUi();
  const [params, setParams] = useSearchParams();
  const [dialog, setDialog] = useState(null); // { type, id }
  const [newId, setNewId] = useState("");

  const { today, services, settings } = state;
  const date = parseDay(params.get("date")) ?? today;
  const editable = date >= today;
  const summary = daySummary(state, date);
  const { rows } = summary;
  const weekday = weekdayName(date);
  const status = dayState(summary, date === today ? "today" : weekday);

  // A new row is marked only for a moment.
  useEffect(() => {
    if (!newId) return undefined;
    const timer = setTimeout(() => setNewId(""), 4000);
    return () => clearTimeout(timer);
  }, [newId]);

  const selectDate = (day, options) => {
    if (day === date) return;
    const next = new URLSearchParams(params);
    next.set("date", day);
    setParams(next, { preventScrollReset: true, ...options });
  };
  const open = (type, id) => setDialog({ type, id });
  const close = () => setDialog(null);

  const commitments = (id) =>
    state.bookings.filter((booking) => booking.serviceId === id && booking.date === date && isUpcoming(booking, today)).length;

  const setStatus = (service, next) => {
    close();
    try {
      setAvailability(date, service.id, next);
      showToast(`${service.name} ${next === "paused" ? "paused" : "resumed"} for ${weekday}. Bookings are unchanged.`);
    } catch (error) {
      showToast(error.message, "error");
    }
  };
  const toggle = ({ service, status: current }) => {
    if (current === "paused") setStatus(service, "available");
    else if (commitments(service.id) > 0) open("pause", service.id);
    else setStatus(service, "paused");
  };

  const chosen = dialog?.id && services.find((service) => service.id === dialog.id);

  return (
    <div className={c.page}>
      <Banner />
      <ServiceWeek date={date} today={today} onSelect={selectDate} />

      <div className={c.columns}>
        <section className={c.schedule} aria-labelledby="day-title">
          <header>
            <span className={c.titleDisc} aria-hidden="true"><Icon name="check" size={15} /></span>
            <h2 id="day-title" aria-live="polite">{weekday}, {shortDate(date)} – Active Services ({summary.active})</h2>
            <span className={c.dayPill} data-tone={status.tone}>{status.label}</span>
          </header>
          {rows.length === 0 ? (
            <div className={c.empty}>
              <Icon name="calendar" size={34} />
              <h3>No services scheduled</h3>
              {editable ? (
                <button type="button" onClick={() => open("add")}><Icon name="plus" size={17} /> Add New Service</button>
              ) : (
                <p>This day has passed, so its schedule cannot be changed.</p>
              )}
            </div>
          ) : (
            <ul>
              {rows.map((row) => (
                <ActiveServiceRow
                  key={row.service.id}
                  row={row}
                  dayName={weekday}
                  hours={settings.hours}
                  isNew={row.service.id === newId}
                  canEdit={editable}
                  onView={() => open("details", row.service.id)}
                  onEdit={() => open("edit", row.service.id)}
                  onToggle={() => toggle(row)}
                />
              ))}
            </ul>
          )}
        </section>

        <div className={c.side}>
          <section className={c.quick} aria-labelledby="quick-actions">
            <h2 id="quick-actions"><Icon name="bolt" size={18} /> Quick Actions</h2>
            <button type="button" onClick={() => open("add")}><Icon name="plus" size={18} /> Add New Service</button>
            <button type="button" disabled={!editable} onClick={() => open("availability")}><Icon name="calendar" size={18} /> Update Availability</button>
            <button type="button" onClick={() => open("schedule")}><Icon name="clock" size={18} /> Manage Schedule</button>
          </section>
          <ProviderDaySummary date={date} title={`${date === today ? "Today" : weekday}'s Summary`} summary={summary} state={status} />
        </div>
      </div>

      {dialog?.type === "add" && (
        <AddServiceDialog
          date={date}
          onClose={close}
          onSaved={(day, id) => {
            selectDate(day);
            setNewId(id);
          }}
        />
      )}
      {dialog?.type === "availability" && <AvailabilityDialog key={date} date={date} onClose={close} onAdd={() => open("add")} />}
      {dialog?.type === "schedule" && <ScheduleDialog date={date} onDate={(day) => selectDate(day, { replace: true })} onClose={close} />}
      {chosen && (dialog.type === "details" || dialog.back) && (
        <ServiceDetails service={chosen} date={date} canEdit={editable} onClose={close} onEdit={() => setDialog({ type: "edit", id: chosen.id, back: true })} />
      )}
      {chosen && dialog.type === "edit" && (
        <EditServiceDialog service={chosen} date={date} onClose={() => setDialog(dialog.back ? { type: "details", id: chosen.id } : null)} />
      )}
      {chosen && dialog.type === "pause" && (
        <ConfirmModal title={`Pause ${chosen.name}`} icon="pause" action="Pause" onClose={close} onConfirm={() => setStatus(chosen, "paused")}>
          <p>{chosen.name} has {plural(commitments(chosen.id), "upcoming booking")} on {weekday}, {shortDate(date)}.</p>
          <p>Existing bookings stay in place. Pausing only stops new ones on this day, and your hours are kept.</p>
        </ConfirmModal>
      )}
    </div>
  );
}
