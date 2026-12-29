import { useSearchParams } from "react-router-dom";
import { useProviderSchedule } from "../../hooks/useProviderSchedule";
import { searchEarnings, uniqueBookings } from "../../utils/earningsMetrics";
import { formatMoney, longDate, plural } from "../../utils/providerSchedule";
import SearchBox from "../SearchBox";

/** Finds days and bookings of the earnings history. Figures on the page do not change. */
export default function EarningsSearch() {
  const { bookings, today } = useProviderSchedule();
  const [params, setParams] = useSearchParams();

  const find = (query) => {
    const found = searchEarnings(uniqueBookings(bookings), today, query);
    return [
      ...found.days.map((day) => ({
        key: day.date,
        param: "date",
        title: longDate(day.date),
        detail: `Whole day · ${plural(day.total, "booking")}`,
        pill: formatMoney(day.credited / 100),
        tone: "active",
      })),
      ...found.bookings.map((booking) => ({
        key: booking.id,
        param: "booking",
        title: `${booking.serviceName} · ${formatMoney(booking.amount)}`,
        detail: `#${booking.id} · ${longDate(booking.date)}`,
        pill: booking.status,
        tone: booking.status,
      })),
    ];
  };

  const select = ({ param, key }) => {
    const next = new URLSearchParams(params);
    next.set(param, key);
    setParams(next, { preventScrollReset: true });
  };

  return (
    <SearchBox label="Search earnings by date, booking ID, service or amount" placeholder="Search earnings..." noun="earnings" find={find} onSelect={select} />
  );
}
