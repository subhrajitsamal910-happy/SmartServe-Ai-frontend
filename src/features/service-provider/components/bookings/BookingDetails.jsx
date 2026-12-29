import { useEffect } from "react";
import { Link } from "react-router-dom";
import { customerOf } from "../../data/demoCustomers";
import { dayLink } from "../../data/navigation";
import { useProviderSchedule } from "../../hooks/useProviderSchedule";
import { formatMoney, formatSlot, isAwaitingPayment, longDate } from "../../utils/providerSchedule";
import Modal from "../Modal";
import BookingActions from "./BookingActions";
import BookingStatus from "./BookingStatus";
import CustomerAvatar from "./CustomerAvatar";
import p from "../../styles/ProviderLayout.module.css";
import b from "../../styles/ManageBookings.module.css";

const amountLabel = (booking) => {
  if (isAwaitingPayment(booking)) return "Awaiting payment";
  return booking.status === "Completed" ? "Credited" : "Price";
};

/** The latest version of one booking, with the same actions as its table row. */
export default function BookingDetails({ id, actions, onClose }) {
  const { bookings, services, settings } = useProviderSchedule();
  const booking = bookings.find((item) => item.id === id);
  const close = <button type="button" className={p.secondary} onClick={onClose}>Close</button>;
  const { result, clearResult } = actions;

  // Show only messages of changes made while this window is open.
  useEffect(() => {
    clearResult();
    return clearResult;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!booking) {
    return <Modal title="Booking" icon="calendar" onClose={onClose} footer={close}><p className={p.empty}>This booking does not exist.</p></Modal>;
  }

  const customer = customerOf(booking);
  const facts = [
    ["Description", booking.description ?? services.find((service) => service.id === booking.serviceId)?.description],
    ["Date", <Link key="date" to={dayLink(booking.date)}>{longDate(booking.date)}</Link>],
    ["Time", formatSlot(booking, settings.hours)],
    ["Location", booking.location],
    ["Notes", booking.notes],
    [amountLabel(booking), Number.isFinite(booking.amount) && formatMoney(booking.amount)],
    ["Completed on", booking.completedOn && longDate(booking.completedOn)],
    ["Cancelled on", booking.cancelledOn && longDate(booking.cancelledOn)],
    ["Reason", booking.cancelReason],
  ].filter(([, value]) => value);

  return (
    <Modal title={`Booking #${id}`} icon="calendar" onClose={onClose} footer={<><BookingActions booking={booking} />{close}</>}>
      <div className={b.person}>
        <CustomerAvatar key={customer.portrait} customer={customer} />
        <div><strong>{customer.name}</strong>{customer.phone && <small>{customer.phone}</small>}</div>
      </div>
      <div className={`${p.rowBetween} ${b.detailsTitle}`}>
        <h3>{booking.serviceName}</h3>
        <BookingStatus status={booking.status} />
      </div>
      <dl className={p.facts}>
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <p className={result?.tone === "error" ? p.error : b.saved} role="status">{result?.id === id && result.message}</p>
    </Modal>
  );
}
