import { useNavigate } from "react-router-dom";
import Icon from "../../admin/components/Icon";
import { BOOKINGS_ROUTE, PROVIDER_ROOT } from "../data/navigation";
import { markRead } from "../services/providerScheduleService";
import { shortDate } from "../utils/providerSchedule";
import p from "../styles/ProviderLayout.module.css";

/** Notifications that open their record, each with a read/unread button. */
export default function NotificationItems({ items, onOpen }) {
  const navigate = useNavigate();
  if (items.length === 0) return <p className={p.empty}>You have no notifications.</p>;
  return (
    <ul className={p.noticeList}>
      {items.map((item) => (
        <li key={item.id} data-unread={!item.read || undefined}>
          <button
            type="button"
            onClick={() => {
              markRead(item.id);
              onOpen?.();
              navigate(item.bookingId ? `${BOOKINGS_ROUTE}?booking=${item.bookingId}` : `${PROVIDER_ROOT}/${item.to}`);
            }}
          >
            <strong>{item.title}{!item.read && <span className={p.srOnly}> (unread)</span>}</strong>
            <span>{item.message}</span>
            <small>{shortDate(item.date)}</small>
          </button>
          <button
            type="button"
            className={p.iconButton}
            title={item.read ? "Mark as unread" : "Mark as read"}
            aria-label={`Mark “${item.title}” as ${item.read ? "unread" : "read"}`}
            onClick={() => markRead(item.id, !item.read)}
          >
            <Icon name={item.read ? "mail" : "check"} size={17} />
          </button>
        </li>
      ))}
    </ul>
  );
}
