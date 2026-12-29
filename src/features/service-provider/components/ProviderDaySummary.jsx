import { Link } from "react-router-dom";
import Icon from "../../admin/components/Icon";
import { BOOKINGS_ROUTE, EARNINGS_ROUTE } from "../data/navigation";
import { formatMoney } from "../utils/providerSchedule";
import c from "../styles/ActiveServices.module.css";

const ICONS = { active: "check", paused: "pause", none: "calendar" };

export default function ProviderDaySummary({ date, title, summary, state }) {
  return (
    <section className={c.summary} aria-labelledby="day-summary">
      <h2 id="day-summary"><Icon name="chart" size={20} /> {title}</h2>
      <dl>
        <div><dt>Active Services</dt><dd>{summary.active}</dd></div>
        <div><dt><Link to={`${BOOKINGS_ROUTE}?date=${date}`}>Total Bookings</Link></dt><dd>{summary.bookings}</dd></div>
        <div><dt><Link to={`${EARNINGS_ROUTE}?date=${date}`}>Earnings</Link></dt><dd>{formatMoney(summary.earnings)}</dd></div>
      </dl>
      <p className={c.message} data-tone={state.tone} role="status">
        <span><Icon name={ICONS[state.tone]} size={16} /></span> {state.message}
      </p>
    </section>
  );
}
