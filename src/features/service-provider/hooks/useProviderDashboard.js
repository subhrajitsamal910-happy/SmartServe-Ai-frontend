import { useMemo } from "react";
import { activeOn, bookingGrowth, topServices } from "../utils/dashboardMetrics";
import { sortBookings } from "../utils/bookingSelectors";
import { averageRating, earningsSummary, uniqueBookings } from "../utils/earningsMetrics";
import { verificationOf } from "../utils/profile";
import { dayOf } from "../utils/providerSchedule";
import { useProviderSchedule } from "./useProviderSchedule";

const RECENT = 3;

/** Everything on the dashboard. It updates with every change of a booking, service or notification. */
export default function useProviderDashboard() {
  const state = useProviderSchedule();
  const { bookings: saved, profile, services, today, settings } = state;
  const bookings = useMemo(() => uniqueBookings(saved), [saved]);
  const figures = useMemo(() => {
    const { lifetime, month } = earningsSummary(bookings, today);
    return {
      earnings: lifetime.credited / 100,
      earningsGrowth: month.growth === null ? null : { value: month.growth, unit: "%" },
      bookingGrowth: bookingGrowth(bookings, today),
      recent: sortBookings(bookings).slice(0, RECENT),
      top: topServices(services, bookings),
    };
  }, [bookings, services, today]);
  return {
    today, bookings, profile, services, settings, ...figures,
    verified: verificationOf(profile).verified,
    rating: averageRating(services),
    activeServices: activeOn(dayOf(state, today), services),
  };
}
