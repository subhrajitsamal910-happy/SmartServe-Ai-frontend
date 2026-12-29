import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

export default function CardHeader({ icon, title, onViewAll, children }) {
  return (
    <div className={s.cardHeader}>
      <h2>
        <Icon name={icon} size={19} />
        {title}
      </h2>
      {onViewAll && (
        <button type="button" className={s.viewAll} onClick={onViewAll} aria-label={`View all: ${title}`}>
          View All <Icon name="arrowRight" size={15} />
        </button>
      )}
      {children}
    </div>
  );
}
