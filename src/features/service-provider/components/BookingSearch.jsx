import { useSearchParams } from "react-router-dom";
import { useProviderSchedule } from "../hooks/useProviderSchedule";
import { formatSlot, matchesBooking, shortDate } from "../utils/providerSchedule";
import SearchBox from "./SearchBox";

/** Finds this provider's bookings. A result opens above the current page, so the selected day stays. */
export default function BookingSearch() {
  const { bookings, settings } = useProviderSchedule();
  const [params, setParams] = useSearchParams();

  const find = (query) =>
    bookings.filter((booking) => matchesBooking(booking, query)).map((booking) => ({
      key: booking.id,
      title: `${booking.serviceName} · ${booking.customer}`,
      detail: `#${booking.id} · ${shortDate(booking.date)}, ${formatSlot(booking, settings.hours)}`,
      pill: booking.status,
      tone: booking.status,
    }));

  const select = ({ key }) => {
    const next = new URLSearchParams(params);
    next.set("booking", key);
    setParams(next, { preventScrollReset: true });
  };

  return (
    <SearchBox label="Search bookings by ID, customer, service or location" placeholder="Search bookings..." noun="bookings" find={find} onSelect={select} />
  );
}
