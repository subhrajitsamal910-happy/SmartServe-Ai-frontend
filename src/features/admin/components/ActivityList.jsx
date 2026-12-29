import { EVENT_TYPES } from "../data/navigation";
import useNow from "../hooks/useNow";
import { formatRelativeTime } from "../utils/format";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

/** `now` is only needed for a snapshot whose times are not relative to the clock. */
export default function ActivityList({ items, onSelect, now: fixedNow }) {
  const clock = useNow();
  const now = fixedNow ?? clock;
  if (items.length === 0) return <p className={s.empty}>No matching activities.</p>;
  return (
    <ul className={s.activityList}>
      {items.map((item) => {
        const { icon, tone } = EVENT_TYPES[item.type];
        return (
          <li key={item.id}>
            <button type="button" onClick={() => onSelect(item)}>
              <span className={`${s.eventIcon} ${s[tone]}`}>
                <Icon name={icon} size={18} />
              </span>
              <span className={s.eventText}>
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </span>
              <time dateTime={new Date(item.time).toISOString()}>{formatRelativeTime(item.time, now)}</time>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
