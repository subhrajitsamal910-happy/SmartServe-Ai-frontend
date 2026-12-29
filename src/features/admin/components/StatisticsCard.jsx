import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

export default function StatisticsCard({ title, value, growth, icon, tone, onClick }) {
  return (
    <button type="button" className={s.statCard} onClick={onClick}>
      <span className={`${s.statIcon} ${s[tone]}`}>
        <Icon name={icon} size={26} />
      </span>
      <span className={s.statText}>
        <strong>{value}</strong>
        <span>{title}</span>
      </span>
      <span className={s.growth}>
        <Icon name="arrowUp" size={12} />
        <span className={s.srOnly}>Growth </span>+{growth}%
      </span>
    </button>
  );
}
