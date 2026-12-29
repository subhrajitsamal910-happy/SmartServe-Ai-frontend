import PlatformOverview from "../components/PlatformOverview";
import PlatformStats from "../components/PlatformStats";
import QuickActions from "../components/QuickActions";
import RecentActivities from "../components/RecentActivities";
import StatisticsCard from "../components/StatisticsCard";
import TopServices from "../components/TopServices";
import WelcomeBanner from "../components/WelcomeBanner";
import { useDashboard } from "../hooks/useDashboard";
import { formatCurrency, formatNumber } from "../utils/format";
import s from "../styles/AdminDashboard.module.css";

const STAT_CARDS = [
  { key: "customers", title: "Total Customers", icon: "users", tone: "purple", entity: "customers" },
  { key: "providers", title: "Total Providers", icon: "provider", tone: "blue", entity: "providers" },
  { key: "bookings", title: "Total Bookings", icon: "calendar", tone: "purple", entity: "bookings" },
  { key: "revenue", title: "Total Revenue", icon: "wallet", tone: "purple", entity: "payments", format: formatCurrency },
];

export default function AdminDashboard() {
  const { data, openPanel } = useDashboard();

  return (
    <>
      <WelcomeBanner />
      <section className={s.statGrid} aria-label="Platform totals">
        {STAT_CARDS.map(({ key, entity, format = formatNumber, ...card }) => (
          <StatisticsCard
            key={key}
            {...card}
            value={format(data.stats[key].value)}
            growth={data.stats[key].growth}
            onClick={() => openPanel({ type: "records", entity })}
          />
        ))}
      </section>
      <div className={s.analyticsGrid}>
        <PlatformOverview />
        <RecentActivities />
      </div>
      <div className={s.bottomGrid}>
        <QuickActions />
        <TopServices />
        <PlatformStats />
      </div>
    </>
  );
}
