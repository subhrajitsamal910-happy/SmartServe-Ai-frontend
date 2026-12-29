import calendar from "../../../../assets/images/provider/manage-bookings/booking-calendar.webp";
import worker from "../../../../assets/images/provider/manage-bookings/bookings-provider.webp";
import Icon from "../../../admin/components/Icon";
import b from "../../styles/ManageBookings.module.css";

export default function BookingsBanner() {
  return (
    <section className={b.hero}>
      <img src={calendar} alt="" width="320" height="320" className={b.heroCalendar} />
      <div className={b.heroCopy}>
        <h1>Manage Bookings</h1>
        <p>View and manage your service bookings</p>
      </div>
      <img src={worker} alt="" width="720" height="480" className={b.worker} />
      <span className={b.heroBadge} aria-hidden="true"><Icon name="calendar" size={26} /></span>
    </section>
  );
}
