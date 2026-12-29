import { useDashboard } from "../hooks/useDashboard";
import { formatDateTime, formatNumber } from "../utils/format";
import ActivitySparkline from "./ActivitySparkline";
import CardHeader from "./CardHeader";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

export default function QuickSummary() {
  const { data } = useDashboard();
  const { total, lastActivity, points } = data.accountActivity;
  return (
    <section className={s.card}>
      <CardHeader icon="history" title="Quick Summary" />
      <div className={p.summaryBody}>
        <dl className={p.summaryList}>
          <div><dt>Total Actions Performed</dt><dd>{formatNumber(total)}</dd></div>
          <div><dt>Last Activity</dt><dd>{formatDateTime(lastActivity)}</dd></div>
          <div><dt>Account Status</dt><dd className={p.statusActive}>{data.profile.status}</dd></div>
        </dl>
        <ActivitySparkline points={points} />
      </div>
    </section>
  );
}
