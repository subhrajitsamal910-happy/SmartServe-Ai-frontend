import Icon from "../../../admin/components/Icon";
import { customerOf } from "../../data/demoCustomers";
import { useProviderSchedule } from "../../hooks/useProviderSchedule";
import { formatSlot, longDate } from "../../utils/providerSchedule";
import BookingActions from "./BookingActions";
import BookingStatus from "./BookingStatus";
import CustomerAvatar from "./CustomerAvatar";
import p from "../../styles/ProviderLayout.module.css";
import b from "../../styles/ManageBookings.module.css";

const CATEGORY_ICONS = { Plumbing: "wrench", Cleaning: "home", Electrical: "bolt", "Car Services": "car", "Pet Care": "paw" };

/**
 * One table that narrow screens show as cards. The roles are written out because
 * browsers drop the table meaning when CSS changes the display of its parts.
 */
export default function BookingList({ rows, onView }) {
  const { services, settings } = useProviderSchedule();
  return (
    <table className={b.table} role="table" aria-labelledby="bookings-heading">
      <thead role="rowgroup">
        <tr role="row">
          {["Customer", "Service", "Date & Time", "Status", "Actions"].map((label) => <th key={label} scope="col" role="columnheader">{label}</th>)}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((booking) => {
          const customer = customerOf(booking);
          const service = services.find((item) => item.id === booking.serviceId);
          return (
            <tr key={booking.id} role="row" data-booking={booking.id}>
              <td role="cell">
                <div className={b.person}>
                  <CustomerAvatar key={customer.portrait} customer={customer} />
                  <div>
                    <strong>{customer.name}</strong>
                    {customer.phone && <small><Icon name="phone" size={13} /><span className={p.srOnly}>Phone, partly hidden:</span> {customer.phone}</small>}
                  </div>
                </div>
              </td>
              <td role="cell">
                <div className={b.service}>
                  <Icon name={CATEGORY_ICONS[service?.category] ?? "wrench"} size={21} />
                  <div><strong>{booking.serviceName}</strong><small>{booking.description ?? service?.description}</small></div>
                </div>
              </td>
              <td role="cell" className={b.when}>
                <span><Icon name="calendar" size={16} /> {longDate(booking.date).slice(5)}</span>
                <span><Icon name="clock" size={16} /> {formatSlot(booking, settings.hours)}</span>
              </td>
              <td role="cell"><BookingStatus status={booking.status} /></td>
              <td role="cell"><BookingActions booking={booking} onView={() => onView(booking.id)} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
