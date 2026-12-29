import { useNavigate } from "react-router-dom";
import { COMPLAINTS_ROUTE, REPORTS_ROUTE } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import CardHeader from "./CardHeader";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

const actions = [
  { label: "Add Provider", icon: "userPlus", tone: "purple", panel: { type: "addProvider" } },
  { label: "Add Service", icon: "grid", tone: "blue", panel: { type: "addService" } },
  { label: "View Reports", icon: "document", tone: "green", to: REPORTS_ROUTE },
  { label: "Manage Complaints", icon: "headset", tone: "orange", to: COMPLAINTS_ROUTE },
];

export default function QuickActions() {
  const { openPanel } = useDashboard();
  const navigate = useNavigate();
  return (
    <section className={s.card}>
      <CardHeader icon="bolt" title="Quick Actions" />
      <div className={s.quickGrid}>
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            className={`${s.quickAction} ${s[action.tone]}`}
            onClick={() => (action.to ? navigate(action.to) : openPanel(action.panel))}
          >
            <Icon name={action.icon} size={26} />
            <span>{action.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
