import CardHeader from "./CardHeader";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

const ACTIONS = [
  { label: "Reply to Complaints", icon: "reply", dialog: { type: "pick", action: "reply" } },
  { label: "Update Status", icon: "edit", dialog: { type: "pick", action: "status" } },
  { label: "View Reports", icon: "chart", dialog: { type: "report" } },
  { label: "Contact Customer", icon: "mail", dialog: { type: "pick", action: "contact" } },
];

export default function ComplaintQuickActions({ onOpen }) {
  return (
    <section className={s.card}>
      <CardHeader icon="bolt" title="Quick Actions" />
      <div className={c.actions}>
        {ACTIONS.map(({ label, icon, dialog }) => (
          <button key={label} type="button" onClick={() => onOpen(dialog)}>
            <Icon name={icon} size={19} />
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
