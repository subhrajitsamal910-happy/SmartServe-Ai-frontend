import { Link } from "react-router-dom";
import Icon from "../../../admin/components/Icon";
import { BOOKINGS_ROUTE, SERVICES_ROUTE } from "../../data/navigation";
import { serviceArt } from "../../data/serviceArt";
import { plural } from "../../utils/providerSchedule";
import FilledIcon from "../FilledIcon";
import d from "../../styles/ProviderDashboard.module.css";

export default function TopServices({ top }) {
  return (
    <section className={`${d.card} ${d.top}`} aria-labelledby="top-services">
      <header>
        <h2 id="top-services"><FilledIcon name="star" size={21} /> Top Services</h2>
        <Link to={SERVICES_ROUTE} className={d.viewAll} aria-label="View all services">View All <Icon name="arrowRight" size={16} /></Link>
      </header>
      {top.length === 0 && <p className={d.empty}>Your most booked services appear here.</p>}
      <ul>
        {top.map(({ id, name, category, bookings }) => {
          const { icon, tint } = serviceArt(category);
          return (
            <li key={id}>
              <Link to={`${BOOKINGS_ROUTE}?service=${encodeURIComponent(id)}`} title={`Show the bookings of ${name}`}>
                <span className={d.circle} data-tint={tint}><img src={icon} alt="" width="30" height="30" /></span>
                <strong>{name}</strong>
                <small>{plural(bookings, "Booking")}</small>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
