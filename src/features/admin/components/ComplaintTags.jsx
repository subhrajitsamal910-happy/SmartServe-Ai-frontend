import { CATEGORY_STYLES, PRIORITY_TONES, STATUS_STYLES } from "../data/complaintData";
import { statusTone } from "../utils/entities";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

export function CategoryTag({ category }) {
  const { icon, tone } = CATEGORY_STYLES[category] ?? { icon: "wrench", tone: "purple" };
  return (
    <span className={`${c.tag} ${s[tone] ?? c[tone]}`}>
      <Icon name={icon} size={13} />
      {category}
    </span>
  );
}

export function StatusTag({ status }) {
  return (
    <span className={`${c.tag} ${s[statusTone(status)]}`}>
      <Icon name={STATUS_STYLES[status].icon} size={13} />
      {status}
    </span>
  );
}

export function PriorityTag({ priority }) {
  return <span className={`${c.tag} ${c.priority} ${s[PRIORITY_TONES[priority]]}`}>{priority}</span>;
}
