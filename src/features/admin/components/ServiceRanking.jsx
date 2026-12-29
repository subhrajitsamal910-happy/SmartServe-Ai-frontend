import { formatNumber } from "../utils/format";
import s from "../styles/AdminDashboard.module.css";

/** Rows of { rank, service }; bar width is relative to the busiest service. */
export default function ServiceRanking({ rows, max, onSelect }) {
  if (rows.length === 0) return <p className={s.empty}>No matching services.</p>;
  return (
    <ol className={s.ranking}>
      {rows.map(({ rank, service }) => (
        <li key={service.id}>
          <button type="button" onClick={() => onSelect(service)}>
            <span className={s.rank}>{rank}</span>
            <span className={s.rankName}>{service.name}</span>
            <span className={s.progress} aria-hidden="true">
              <span style={{ width: `${max ? (service.bookings / max) * 100 : 0}%` }} />
            </span>
            <span className={s.rankCount}>{formatNumber(service.bookings)} Bookings</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
