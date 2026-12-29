import { useDashboard } from "../hooks/useDashboard";
import { formatDateTime, formatLongDate } from "../utils/format";
import AdminAvatar from "./AdminAvatar";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

export default function ProfileIdentity() {
  const { data, openPanel } = useDashboard();
  const { name, role, joinedOn, lastLogin } = data.profile;
  return (
    <section className={`${s.card} ${p.identity}`} aria-label="Account overview">
      <div className={p.portrait}>
        <AdminAvatar alt={`Photo of ${name}`} />
        <button type="button" onClick={() => openPanel({ type: "photo" })} aria-label="Change profile photo">
          <Icon name="camera" size={17} />
        </button>
      </div>
      <h2>{name}</h2>
      <span className={p.rolePill}>
        <Icon name="crown" size={14} /> {role}
      </span>
      <dl className={p.dates}>
        <div>
          <Icon name="calendar" size={18} />
          <dt>Joined On</dt>
          <dd>{formatLongDate(joinedOn)}</dd>
        </div>
        <div>
          <Icon name="history" size={18} />
          <dt>Last Login</dt>
          <dd>{formatDateTime(lastLogin)}</dd>
        </div>
      </dl>
    </section>
  );
}
