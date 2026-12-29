import { Link } from "react-router-dom";
import { ACTIVE_SERVICES_ROUTE, BOOKINGS_ROUTE, EARNINGS_ROUTE, REVIEWS_ROUTE } from "../../data/navigation";
import { formatMoney, plural } from "../../utils/providerSchedule";
import FilledIcon from "../FilledIcon";
import Growth from "./Growth";
import d from "../../styles/ProviderDashboard.module.css";

const COMPARED = "This month compared with the same days last month";

function StatCard({ icon, tint, to, value, label, children }) {
  return (
    <li>
      <Link to={to} className={d.stat}>
        <span className={d.circle} data-tint={tint}><FilledIcon name={icon} size={28} /></span>
        <span className={d.statText}><strong>{value}</strong><span>{label}</span></span>
        {children}
      </Link>
    </li>
  );
}

export default function DashboardStats({ bookings, bookingGrowth, earnings, earningsGrowth, rating, activeServices }) {
  return (
    <ul className={d.stats} aria-label="Your figures">
      <StatCard icon="calendar" to={BOOKINGS_ROUTE} value={bookings.length.toLocaleString("en-IN")} label="Total Bookings">
        {bookingGrowth && <Growth {...bookingGrowth} title={COMPARED} />}
      </StatCard>
      <StatCard icon="moneyBag" to={EARNINGS_ROUTE} value={formatMoney(earnings)} label="Total Earnings">
        {earningsGrowth && <Growth {...earningsGrowth} title={COMPARED} />}
      </StatCard>
      <StatCard icon="star" tint="amber" to={REVIEWS_ROUTE} value={rating.average === null ? "–" : rating.average.toFixed(1)} label="Rating">
        <span className={d.growth} data-tone="same">{plural(rating.reviews, "review")}</span>
      </StatCard>
      <StatCard icon="chart" to={ACTIVE_SERVICES_ROUTE} value={activeServices} label="Active Services">
        <span className={d.growth} data-tone="same">Today</span>
      </StatCard>
    </ul>
  );
}
