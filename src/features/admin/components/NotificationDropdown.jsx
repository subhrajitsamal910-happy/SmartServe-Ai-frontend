import { useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import useDismiss from "../hooks/useDismiss";
import Icon from "./Icon";
import NotificationList from "./NotificationList";
import s from "../styles/AdminDashboard.module.css";

export default function NotificationDropdown() {
  const { data, openPanel, openRecord, run } = useDashboard();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const unread = data.notifications.filter((item) => !item.read).length;

  return (
    <div className={s.menuWrap} ref={ref}>
      <button
        type="button"
        className={s.bell}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="bell" size={23} />
        {unread > 0 && <span className={s.bellBadge}>{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className={`${s.dropdown} ${s.notificationDropdown}`}>
          <div className={s.dropdownHeader}>
            <h2>Notifications</h2>
            <button
              type="button"
              className={s.linkButton}
              disabled={unread === 0}
              onClick={() => run((api) => api.markAllNotificationsAsRead())}
            >
              Mark all as read
            </button>
          </div>
          <NotificationList items={data.notifications.slice(0, 5)} 
            onSelect={(item) => {
              setOpen(false);
              openRecord(item.ref);
            }}
          />
          <button type="button" className={s.dropdownFooter} 
            onClick={() => {
              setOpen(false);
              openPanel({ type: "notifications" });
            }}
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}
