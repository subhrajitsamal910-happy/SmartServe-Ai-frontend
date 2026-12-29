import Icon from "../../../admin/components/Icon";
import { useProviderUi } from "../../hooks/useProviderSchedule";
import BookingDateRange from "./BookingDateRange";
import b from "../../styles/ManageBookings.module.css";

function Select({ label, all, value, options, onChange }) {
  return (
    <span className={b.select}>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{all}</option>
        {options.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      <Icon name="chevron" size={16} />
    </span>
  );
}

export default function BookingFilters({ criteria, services, statuses, onChange }) {
  const { bookingQuery } = useProviderUi();
  const searchNow = () => bookingQuery.apply(bookingQuery.text);
  // Not a form, because the date range is one and forms cannot be nested.
  return (
    <div className={b.toolbar} role="group" aria-label="Filter bookings">
      <div className={b.query}>
        <Icon name="search" size={18} />
        <input
          type="search"
          aria-label="Search by customer name, service or booking ID"
          placeholder="Search by customer name or service..."
          autoComplete="off"
          value={bookingQuery.text}
          onChange={(event) => bookingQuery.change(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && searchNow()}
        />
      </div>
      <Select label="Service" all="All Services" value={criteria.service} options={services} onChange={(service) => onChange({ service })} />
      <Select label="Status" all="All Status" value={criteria.status} options={statuses.map((name) => ({ id: name, name }))} onChange={(status) => onChange({ status })} />
      <BookingDateRange range={{ from: criteria.from, to: criteria.to }} onChange={onChange} />
      <button type="button" className={b.searchButton} onClick={searchNow}><Icon name="search" size={18} /> Search</button>
    </div>
  );
}
