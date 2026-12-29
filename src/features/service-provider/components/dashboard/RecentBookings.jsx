import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../../admin/components/Icon";
import { BOOKINGS_ROUTE } from "../../data/navigation";
import { serviceArt } from "../../data/serviceArt";
import { formatSlot, longDate } from "../../utils/providerSchedule";
import FilledIcon from "../FilledIcon";
import p from "../../styles/ProviderLayout.module.css";
import d from "../../styles/ProviderDashboard.module.css";

/** "Dec 25, 2026" */
const dateText = (date) => longDate(date).replace(/^\w+, /, "");

/** The first bookings of Manage Bookings. A row opens its details above the dashboard. */
export default function RecentBookings({ recent, services, hours }) {
  const [params, setParams] = useSearchParams();
  const open = (id) => {
    const next = new URLSearchParams(params);
    next.set("booking", id);
    setParams(next, { preventScrollReset: true });
  };
  return (
    <section className={`${d.card} ${d.recent}`} aria-labelledby="recent-bookings">
      <header>
        <h2 id="recent-bookings"><FilledIcon name="calendar" size={21} /> Recent Bookings</h2>
        <Link to={BOOKINGS_ROUTE} className={d.viewAll} aria-label="View all bookings">View All <Icon name="arrowRight" size={16} /></Link>
      </header>
      {recent.length === 0 && <p className={d.empty}>You have no bookings yet. New requests appear here.</p>}
      <ul>
        {recent.map((booking) => (
          <li key={booking.id} data-booking={booking.id}>
            <button type="button" aria-haspopup="dialog" title={`${booking.customer} · #${booking.id}`} onClick={() => open(booking.id)}>
              <img src={serviceArt(services.find(({ id }) => id === booking.serviceId)?.category).icon} alt="" width="26" height="26" />
              <span>
                <strong>{booking.serviceName}</strong>
                <small>{dateText(booking.date)} • {formatSlot(booking, hours)}</small>
              </span>
              <span className={p.pill} data-tone={booking.status}>{booking.status}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
