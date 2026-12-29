import Icon from "../../../admin/components/Icon";
import { STATUSES } from "../../utils/bookingSelectors";
import { StatusDisc } from "./BookingStatus";
import b from "../../styles/ManageBookings.module.css";

/** Totals of all bookings. A card filters the list by its status. */
export default function BookingSummary({ total, counts, status, onStatus }) {
  const card = (value, count, label, icon) => (
    <button key={label} type="button" aria-pressed={status === value} onClick={() => onStatus(value)}>
      <span className={b.cardIcon} data-tone={value || "all"}>{icon}</span>
      <span className={b.cardText}><strong>{count}</strong> <span>{label}</span></span>
    </button>
  );
  return (
    <section className={b.cards} aria-label="Bookings by status">
      {card("", total, "Total Bookings", <Icon name="calendar" size={27} />)}
      {STATUSES.map((item) => card(item, counts[item], item, <StatusDisc status={item} size={19} />))}
    </section>
  );
}
