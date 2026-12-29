import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import r from "../styles/AdminReports.module.css";

/** White report card. The heading can take focus, so search can jump to it. */
export default function ReportCard({ id, icon, title, caption, action, controls, className = "", children }) {
  return (
    <section className={`${s.card} ${r.card} ${className}`} aria-labelledby={id}>
      <div className={r.cardHeader}>
        <div>
          <h2 id={id} tabIndex={-1}>
            <span className={r.headingIcon}><Icon name={icon} size={17} /></span>
            {title}
          </h2>
          <p className={r.caption}>{caption}</p>
        </div>
        {action && (
          <button type="button" className={r.cardAction} onClick={action.onClick} aria-label={`${action.label}: ${title}`}>
            {action.label} <Icon name="arrowRight" size={13} />
          </button>
        )}
        {controls}
      </div>
      {children}
    </section>
  );
}
