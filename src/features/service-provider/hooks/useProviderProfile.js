import { useMemo } from "react";
import { averageRating, earningsSummary, uniqueBookings } from "../utils/earningsMetrics";
import { verificationOf } from "../utils/profile";
import { useProviderSchedule } from "./useProviderSchedule";

/** The provider's profile, with the totals that Manage Bookings, Earnings and Reviews show. */
export default function useProviderProfile() {
  const { bookings: saved, profile, services, today } = useProviderSchedule();
  const bookings = useMemo(() => uniqueBookings(saved), [saved]);
  const { lifetime } = useMemo(() => earningsSummary(bookings, today), [bookings, today]);
  return {
    profile,
    services,
    verification: verificationOf(profile),
    totals: { bookings: bookings.length, earnings: lifetime.credited / 100, ...averageRating(services) },
  };
}
