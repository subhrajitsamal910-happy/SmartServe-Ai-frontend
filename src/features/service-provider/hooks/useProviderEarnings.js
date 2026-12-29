import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { averageRating, dailyEarnings, dayEarnings, earningsSummary, resolveRange, uniqueBookings } from "../utils/earningsMetrics";
import { parseDay } from "../utils/providerSchedule";
import { useProviderSchedule } from "./useProviderSchedule";

/** Figures of the Earnings page. The chosen range and the opened day are kept in the address. */
export default function useProviderEarnings() {
  const { bookings: saved, services, today } = useProviderSchedule();
  const [params, setParams] = useSearchParams();
  const bookings = useMemo(() => uniqueBookings(saved), [saved]);
  const summary = useMemo(() => earningsSummary(bookings, today), [bookings, today]);

  const id = params.get("range");
  const from = params.get("from");
  const to = params.get("to");
  const range = useMemo(() => resolveRange({ id, from, to }, today), [id, from, to, today]);
  const days = useMemo(() => dailyEarnings(bookings, range), [bookings, range]);
  const openedDate = parseDay(params.get("date"));

  /** Changes some address parameters and keeps the others. Null removes one. */
  const update = (changes, options) => {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(changes)) {
      if (value === null) next.delete(name);
      else next.set(name, value);
    }
    setParams(next, { preventScrollReset: true, ...options });
  };

  return {
    today,
    bookings,
    summary,
    rating: averageRating(services),
    range,
    days,
    openedDay: openedDate && dayEarnings(bookings, openedDate),
    setRange: (next, custom) => update({ range: next === "7d" ? null : next, from: custom?.from ?? null, to: custom?.to ?? null }),
    openDay: (date) => update({ date }),
    closeDay: () => update({ date: null }, { replace: true }),
  };
}
