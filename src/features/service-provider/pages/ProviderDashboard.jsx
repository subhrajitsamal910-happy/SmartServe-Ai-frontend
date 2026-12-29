import BookingOverview from "../components/dashboard/BookingOverview";
import DashboardStats from "../components/dashboard/DashboardStats";
import EarningsSummary from "../components/dashboard/EarningsSummary";
import GrowthBanner from "../components/dashboard/GrowthBanner";
import RecentBookings from "../components/dashboard/RecentBookings";
import TopServices from "../components/dashboard/TopServices";
import WelcomeBanner from "../components/dashboard/WelcomeBanner";
import useProviderDashboard from "../hooks/useProviderDashboard";
import d from "../styles/ProviderDashboard.module.css";

export default function ProviderDashboard() {
  const data = useProviderDashboard();
  const { bookings, today } = data;
  return (
    <div className={d.page}>
      <WelcomeBanner profile={data.profile} verified={data.verified} />
      <DashboardStats {...data} />
      <div className={d.analytics}>
        <BookingOverview bookings={bookings} today={today} />
        <RecentBookings recent={data.recent} services={data.services} hours={data.settings.hours} />
      </div>
      <div className={d.bottom}>
        <TopServices top={data.top} />
        <EarningsSummary bookings={bookings} today={today} />
        <GrowthBanner />
      </div>
    </div>
  );
}
