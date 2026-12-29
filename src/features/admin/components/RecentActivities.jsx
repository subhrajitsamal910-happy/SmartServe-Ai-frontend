import { useDashboard } from "../hooks/useDashboard";
import ActivityList from "./ActivityList";
import CardHeader from "./CardHeader";
import s from "../styles/AdminDashboard.module.css";

export default function RecentActivities() {
  const { data, openPanel, openRecord } = useDashboard();
  return (
    <section className={s.card}>
      <CardHeader icon="bolt" title="Recent Activities" onViewAll={() => openPanel({ type: "activities" })} />
      <ActivityList items={data.activities.slice(0, 5)} onSelect={(item) => openRecord(item.ref)} />
    </section>
  );
}
