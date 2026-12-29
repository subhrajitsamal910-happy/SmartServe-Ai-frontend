import { useState } from "react";
import { COMPLAINT_STATUSES, STATUS_STYLES } from "../data/complaintData";
import CardHeader from "./CardHeader";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

/** Donut of every complaint by status. Segments and legend filter the list. */
export default function ComplaintOverview({ counts, total, selected, onSelect }) {
  const [pointed, setPointed] = useState(null); // status under the pointer or focus

  const shareOf = (status) => (total === 0 ? 0 : (counts[status] / total) * 100);
  const segments = COMPLAINT_STATUSES.map((status, index) => ({
    status,
    share: shareOf(status),
    // Each segment starts where the ones before it end.
    offset: COMPLAINT_STATUSES.slice(0, index).reduce((sum, earlier) => sum + shareOf(earlier), 0),
    color: STATUS_STYLES[status].color,
  }));
  const point = (status) => ({
    onPointerEnter: () => setPointed(status),
    onPointerLeave: () => setPointed(null),
    onFocus: () => setPointed(status),
    onBlur: () => setPointed(null),
  });
  const dimmed = (status) => selected && selected !== status;

  return (
    <section className={`${s.card} ${c.overview}`}>
      <CardHeader icon="donut" title="Complaint Overview" />
      <div className={c.overviewBody}>
        {/* The legend offers the same values and actions to keyboards and screen readers. */}
        <div className={c.donut} aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="46" className={c.donutTrack} />
            {segments.filter(({ share }) => share > 0).map(({ status, share, offset: start, color }) => (
              <circle
                key={status}
                cx="60"
                cy="60"
                r="46"
                pathLength="100"
                stroke={color}
                strokeDasharray={`${share} ${100 - share}`}
                strokeDashoffset={-start}
                opacity={dimmed(status) ? 0.35 : 1}
                onClick={() => onSelect(status)}
                {...point(status)}
              >
                <title>{`${status}: ${counts[status]}`}</title>
              </circle>
            ))}
          </svg>
          <p>
            <strong>{pointed ? counts[pointed] : total}</strong>
            <span>{pointed ?? "Total"}</span>
          </p>
        </div>
        <ul className={c.legend}>
          {segments.map(({ status, share, color }) => (
            <li key={status}>
              <button type="button" aria-pressed={selected === status} onClick={() => onSelect(status)} {...point(status)}>
                <i style={{ background: color }} />
                <span>{status}</span>
                <b>{counts[status]} <small>({Math.round(share)}%)</small></b>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
