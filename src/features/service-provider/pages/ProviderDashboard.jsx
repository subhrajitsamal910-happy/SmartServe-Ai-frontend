import { Link } from "react-router-dom";
import PanelPage from "../components/PanelPage";
import { ACTIVE_SERVICES_ROUTE, dayLink } from "../data/navigation";
import { useProviderSchedule } from "../hooks/useProviderSchedule";
import { dayState, daySummary, formatMoney, plural, shortDate, weekdayName, weekOf } from "../utils/providerSchedule";
import p from "../styles/ProviderLayout.module.css";

export default function ProviderDashboard() {
  const state = useProviderSchedule();
  const days = weekOf(state.today).map((date) => ({ date, summary: daySummary(state, date) }));
  const total = (key) => days.reduce((sum, { summary }) => sum + summary[key], 0);
  return (
    <PanelPage
      title={`Welcome, ${state.profile.name.split(" ")[0]}`}
      text={`This week: ${plural(total("bookings"), "booking")}, ${formatMoney(total("earnings"))} earned`}
      action={<Link className={p.primary} to={ACTIVE_SERVICES_ROUTE}>Open Active Services</Link>}
    >
      <ul className={p.lines}>
        {days.map(({ date, summary }) => {
          const status = dayState(summary, weekdayName(date));
          return (
            <li key={date}>
              <Link to={dayLink(date)}>{weekdayName(date)}, {shortDate(date)}{date === state.today && " (today)"}</Link>
              <span>{summary.active} of {plural(summary.total, "service")} · {plural(summary.bookings, "booking")} · {formatMoney(summary.earnings)}</span>
              <span className={p.pill} data-tone={status.tone}>{status.label}</span>
            </li>
          );
        })}
      </ul>
    </PanelPage>
  );
}
