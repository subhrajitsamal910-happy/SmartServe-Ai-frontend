import { EVENT_TYPES } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import useNow from "../hooks/useNow";
import { formatRelativeTime } from "../utils/format";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

/** A verification request opens the application instead of the provider's record. */
const withTarget = (item) =>
  item.title === "Verification requested" ? { ...item, ref: { ...item.ref, entity: "applications" } } : item;

/** Notification rows, used by the bell dropdown and the "all" panel. */
export default function NotificationList({ items, onSelect }) {
  const { run } = useDashboard();
  const now = useNow();

  if (items.length === 0) return <p className={s.empty}>No notifications.</p>;

  return (
    <ul className={s.notificationList}>
      {items.map((item) => {
        const { icon, tone } = EVENT_TYPES[item.type];
        return (
          <li key={item.id} className={item.read ? "" : s.unread}>
            <button
              type="button"
              className={s.notificationMain}
              onClick={() => {
                if (!item.read) run((api) => api.markNotificationAsRead(item.id));
                onSelect(withTarget(item));
              }}
            >
              <span className={`${s.eventIcon} ${s[tone]}`}>
                <Icon name={icon} size={17} />
              </span>
              <span className={s.eventText}>
                <strong>{item.title}</strong>
                <span>{item.message}</span>
                <small>{formatRelativeTime(item.time, now)}</small>
              </span>
            </button>
            {!item.read && (
              <button
                type="button"
                className={s.iconButton}
                title="Mark as read"
                aria-label={`Mark as read: ${item.title}`}
                onClick={() => run((api) => api.markNotificationAsRead(item.id))}
              >
                <Icon name="check" size={16} />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
