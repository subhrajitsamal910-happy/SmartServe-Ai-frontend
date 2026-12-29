import { useState } from "react";
import { DEMO_COMPARISONS } from "../data/complaintData";
import useDismiss from "../hooks/useDismiss";
import { averageResolution, formatDays } from "../utils/complaints";
import { formatNumber } from "../utils/format";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

function StatCard({ icon, iconClass, value, title, change, changeClass, ...button }) {
  return (
    <button type="button" className={s.statCard} {...button}>
      <span className={`${s.statIcon} ${iconClass}`}>
        <Icon name={icon} size={25} />
      </span>
      <span className={s.statText}>
        <strong>{value}</strong>
        <span>{title}</span>
      </span>
      {change && (
        <span className={`${s.growth} ${changeClass}`} title="Demo comparison with the previous period">
          <Icon name="arrowUp" size={12} />
          <span className={s.srOnly}>Demo comparison: </span>+{change}%
        </span>
      )}
    </button>
  );
}

/** Cards always describe every complaint, whatever the list is filtered to. */
export default function ComplaintStats({ complaints, counts, onFilter }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const { average, count } = averageResolution(complaints);

  return (
    <section className={`${s.statGrid} ${c.stats}`} aria-label="Complaint totals">
      <StatCard
        icon="megaphone"
        iconClass={s.purple}
        value={formatNumber(complaints.length)}
        title="Total Complaints"
        change={DEMO_COMPARISONS.total}
        onClick={() => onFilter("")}
      />
      <StatCard
        icon="clock"
        iconClass={s.purple}
        value={formatNumber(counts.Pending)}
        title="Pending"
        change={DEMO_COMPARISONS.pending}
        changeClass={c.amber}
        onClick={() => onFilter("Pending")}
      />
      <StatCard
        icon="checkCircle"
        iconClass={s.green}
        value={formatNumber(counts.Resolved)}
        title="Resolved"
        change={DEMO_COMPARISONS.resolved}
        onClick={() => onFilter("Resolved")}
      />
      <div className={c.averageCard} ref={ref}>
        <StatCard
          icon="star"
          iconClass={s.purple}
          value={formatDays(average)}
          title="Avg. Resolution Time"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        />
        {open && (
          <div className={`${s.dropdown} ${c.averageInfo}`} role="status">
            <strong>{count} resolved {count === 1 ? "complaint" : "complaints"} counted</strong>
            <p>For each one, we take the time from creation to resolution. The average is rounded to one decimal place.</p>
          </div>
        )}
      </div>
    </section>
  );
}
