import { statusTone } from "../utils/entities";
import { statusLabel } from "../utils/providers";
import s from "../styles/AdminDashboard.module.css";

export default function StatusPill({ status }) {
  return <span className={`${s.pill} ${s[statusTone(status)]}`}>{statusLabel(status)}</span>;
}
