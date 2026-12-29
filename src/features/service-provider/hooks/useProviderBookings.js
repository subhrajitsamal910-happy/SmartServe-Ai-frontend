import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { filterBookings, pageOf, serviceOptions, sortBookings, statusCounts, STATUSES } from "../utils/bookingSelectors";
import { uniqueBookings } from "../utils/earningsMetrics";
import { parseDay } from "../utils/providerSchedule";
import { useProviderSchedule, useProviderUi } from "./useProviderSchedule";

/**
 * Filters and pages of Manage Bookings. They are kept in the address, except for the
 * search text, which may be a customer's name.
 */
export default function useProviderBookings() {
  const { bookings: saved, services } = useProviderSchedule();
  const { bookingQuery } = useProviderUi();
  const [params, setParams] = useSearchParams();
  const query = bookingQuery.applied;

  const bookings = useMemo(() => sortBookings(uniqueBookings(saved)), [saved]);
  const counts = useMemo(() => statusCounts(bookings), [bookings]);
  const serviceList = useMemo(() => serviceOptions(services, bookings), [services, bookings]);
  const statuses = [...STATUSES, ...Object.keys(counts).filter((status) => !STATUSES.includes(status))];

  // `date` is one day; other pages link with it.
  const from = parseDay(params.get("from") ?? params.get("date")) ?? "";
  const to = parseDay(params.get("to") ?? params.get("date")) ?? "";
  const validDates = from && to && from <= to;
  const criteria = {
    query,
    service: serviceList.some(({ id }) => id === params.get("service")) ? params.get("service") : "",
    status: statuses.includes(params.get("status")) ? params.get("status") : "",
    from: validDates ? from : "",
    to: validDates ? to : "",
  };

  const update = (changes, options) => {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    if (next.toString() !== params.toString()) setParams(next, { preventScrollReset: true, ...options });
  };

  // A new search starts on the first page.
  const lastQuery = useRef(query);
  useEffect(() => {
    if (lastQuery.current === query) return;
    lastQuery.current = query;
    update({ page: "" }, { replace: true });
  });

  return {
    total: bookings.length,
    counts,
    criteria,
    services: serviceList,
    statuses,
    filtered: Object.values(criteria).some(Boolean),
    list: pageOf(filterBookings(bookings, criteria), Number(params.get("page") ?? 1)),
    setCriteria: (changes) => update({ ...("from" in changes && { date: "" }), ...changes, page: "" }),
    setPage: (page) => update({ page: page > 1 ? String(page) : "" }),
    openBooking: (booking) => update({ booking }),
    resetAll: () => {
      bookingQuery.apply("");
      update({ service: "", status: "", from: "", to: "", date: "", page: "" });
    },
  };
}
