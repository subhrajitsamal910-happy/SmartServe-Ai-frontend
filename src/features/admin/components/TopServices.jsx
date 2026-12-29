import { useDashboard } from "../hooks/useDashboard";
import CardHeader from "./CardHeader";
import ServiceRanking from "./ServiceRanking";
import s from "../styles/AdminDashboard.module.css";

export default function TopServices() {
  const { data, openPanel } = useDashboard();
  const rows = data.services.slice(0, 5).map((service, index) => ({ rank: index + 1, service }));
  return (
    <section className={s.card}>
      <CardHeader icon="star" title="Top Services" onViewAll={() => openPanel({ type: "ranking" })} />
      <ServiceRanking
        rows={rows}
        max={data.services[0]?.bookings}
        onSelect={(service) => openPanel({ type: "record", entity: "services", id: service.id })}
      />
    </section>
  );
}
