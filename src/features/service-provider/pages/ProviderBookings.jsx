import { useEffect } from "react";
import Icon from "../../admin/components/Icon";
import BookingFilters from "../components/bookings/BookingFilters";
import BookingList from "../components/bookings/BookingList";
import BookingPagination from "../components/bookings/BookingPagination";
import BookingsBanner from "../components/bookings/BookingsBanner";
import BookingSummary from "../components/bookings/BookingSummary";
import useProviderBookings from "../hooks/useProviderBookings";
import { useProviderUi } from "../hooks/useProviderSchedule";
import { plural } from "../utils/providerSchedule";
import p from "../styles/ProviderLayout.module.css";
import b from "../styles/ManageBookings.module.css";

export default function ProviderBookings() {
  const { bookingQuery } = useProviderUi();
  const { total, counts, criteria, services, statuses, filtered, list, setCriteria, setPage, openBooking, resetAll } = useProviderBookings();

  // The next visit starts without the old search text.
  useEffect(() => () => bookingQuery.apply(""), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={b.page}>
      <BookingsBanner />
      <BookingSummary total={total} counts={counts} status={criteria.status} onStatus={(status) => setCriteria({ status })} />
      <BookingFilters criteria={criteria} services={services} statuses={statuses} onChange={setCriteria} />

      <section aria-labelledby="bookings-heading">
        <h2 id="bookings-heading" className={p.srOnly} tabIndex={-1} data-bookings-heading>Bookings</h2>
        <div className={b.matches} data-shown={filtered || undefined}>
          <span role="status">{filtered && `${plural(list.total, "booking")} found`}</span>
          {filtered && <button type="button" className={p.textButton} onClick={resetAll}><Icon name="close" size={14} /> Clear filters</button>}
        </div>
        {list.total > 0 ? (
          <div className={b.panel}><BookingList rows={list.rows} onView={openBooking} /></div>
        ) : (
          <div className={`${b.panel} ${b.none}`}>
            <Icon name="calendar" size={34} />
            <h3>{total === 0 ? "No bookings yet" : "No bookings match"}</h3>
            <p>{total === 0 ? "New requests from customers will appear here." : "Try another name, service, status or date range."}</p>
          </div>
        )}
        <footer className={b.footer}>
          <p>Showing {list.first} – {list.last} of {plural(list.total, "booking")} <span className={b.demo} title="Fictional bookings, saved only in this browser">Demo data</span></p>
          <BookingPagination page={list.page} pages={list.pages} onPage={setPage} />
        </footer>
      </section>
    </div>
  );
}
