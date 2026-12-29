import { useDashboard } from "../hooks/useDashboard";
import { formatCurrency, formatNumber } from "../utils/format";
import Icon from "./Icon";
import p from "../styles/AdminProfile.module.css";

// Same totals and record lists as the dashboard cards.
const METRICS = [
  { key: "customers", label: "Total Customers", icon: "users", tone: "purple", entity: "customers" },
  { key: "providers", label: "Providers", icon: "provider", tone: "blue", entity: "providers" },
  { key: "bookings", label: "Bookings", icon: "calendar", tone: "green", entity: "bookings" },
  { key: "revenue", label: "Total Revenue", icon: "rupee", tone: "orange", entity: "payments", format: formatCurrency },
];

export default function ProfileMetrics() {
  const { data, openPanel } = useDashboard();
  return (
    <section className={p.metrics} aria-label="Platform totals">
      {METRICS.map(({ key, label, icon, tone, entity, format = formatNumber }) => (
        <button
          key={key}
          type="button"
          className={`${p.metric} ${p[tone]}`}
          onClick={() => openPanel({ type: "records", entity })}
        >
          <Icon name={icon} size={25} />
          <strong>{format(data.stats[key].value)}</strong>
          <span>{label}</span>
        </button>
      ))}
    </section>
  );
}
