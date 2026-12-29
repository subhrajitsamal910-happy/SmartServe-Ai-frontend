import { Link } from "react-router-dom";
import Icon from "../../admin/components/Icon";
import { useProviderSchedule } from "../hooks/useProviderSchedule";
import { dayOf, formatSlot, longDate } from "../utils/providerSchedule";
import Modal from "./Modal";
import ServiceImage, { Rating } from "./ServiceImage";
import p from "../styles/ProviderLayout.module.css";

/** One service with its hours and bookings on `date`. */
export default function ServiceDetails({ service, date, canEdit = true, onEdit, onClose }) {
  const state = useProviderSchedule();
  const { hours } = state.settings;
  const entry = dayOf(state, date)[service.id];
  const bookings = state.bookings.filter((booking) => booking.serviceId === service.id && booking.date === date);
  return (
    <Modal
      title="Service Details"
      icon="wrench"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={p.secondary} onClick={onClose}>Close</button>
          {canEdit && <button type="button" className={p.primary} onClick={onEdit}><Icon name="edit" size={16} /> Edit</button>}
        </>
      }
    >
      <ServiceImage service={service} className={p.largeImage} />
      <div className={p.rowBetween}>
        <h3>{service.name}</h3>
        {entry && <span className={p.pill} data-tone={entry.status}>{entry.status === "available" ? "Available" : "Paused"}</span>}
      </div>
      <p className={p.muted}>{service.description}</p>
      <dl className={p.facts}>
        <div><dt>Category</dt><dd>{service.category}</dd></div>
        <div><dt>Location</dt><dd>{service.location}</dd></div>
        <div><dt>Rating</dt><dd><Rating service={service} /></dd></div>
        <div>
          <dt>{longDate(date)}</dt>
          <dd>{entry ? entry.slots.map((slot) => <div key={slot.start}>{formatSlot(slot, hours)}</div>) : "Not scheduled"}</dd>
        </div>
      </dl>
      <h4>Bookings on this day</h4>
      {bookings.length === 0 ? (
        <p className={p.muted}>No bookings.</p>
      ) : (
        <ul className={p.lines}>
          {bookings.map((booking) => (
            <li key={booking.id}>
              <Link to={`?date=${date}&booking=${booking.id}`}>#{booking.id} · {booking.customer}</Link>
              <span>{formatSlot(booking, hours)}</span>
              <span className={p.pill} data-tone={booking.status}>{booking.status}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
