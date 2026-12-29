import { EVENT_TYPES } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import { formatIndiaDateTime, formatRelativeTime } from "../utils/format";
import Icon from "./Icon";
import ReportCard from "./ReportCard";
import s from "../styles/AdminDashboard.module.css";
import r from "../styles/AdminReports.module.css";

/** Opens the record behind an event, or its own details when it has no record. */
export function useOpenActivity() {
  const { openRecord, pushPanel } = useDashboard();
  return (item) => (item.ref ? openRecord(item.ref) : pushPanel({ type: "report", view: "activity", id: item.id }));
}

export default function ReportActivities({ report, now }) {
  const { openPanel } = useDashboard();
  const openActivity = useOpenActivity();
  const items = report.activities.slice(0, 3);
  return (
    <ReportCard
      id="report-activities"
      icon="clock"
      title="Recent Activities"
      caption={report.mode === "sample" ? "Before the snapshot time" : "Latest admin events"}
      action={{ label: "View All", onClick: () => openPanel({ type: "report", view: "activities" }) }}
    >
      {items.length === 0 ? (
        <p className={r.empty}>Nothing has happened yet.</p>
      ) : (
        <ol className={r.timeline}>
          {items.map((item) => {
            const { icon, tone } = EVENT_TYPES[item.type] ?? { icon: "info", tone: "purple" };
            const exact = `${formatIndiaDateTime(item.time)} IST`;
            return (
              <li key={item.id}>
                <button type="button" onClick={() => openActivity(item)} title={exact}>
                  <span className={`${r.eventIcon} ${s[tone]}`}><Icon name={icon} size={16} /></span>
                  <span className={r.eventText}>
                    <strong>{item.title}</strong>
                    <span>{item.description}</span>
                  </span>
                  <time dateTime={new Date(item.time).toISOString()}>
                    {formatRelativeTime(item.time, now)}
                    <span className={r.exactTime}>{exact}</span>
                  </time>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </ReportCard>
  );
}
