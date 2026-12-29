import NotificationItems from "../components/NotificationItems";
import PanelPage from "../components/PanelPage";
import { useProviderSchedule } from "../hooks/useProviderSchedule";
import { markRead } from "../services/providerScheduleService";
import p from "../styles/ProviderLayout.module.css";

export default function ProviderNotifications() {
  const { notifications } = useProviderSchedule();
  const unread = notifications.filter((item) => !item.read).length;
  return (
    <PanelPage
      title="Notifications"
      text={`${unread} unread`}
      action={<button type="button" className={p.primary} disabled={unread === 0} onClick={() => markRead()}>Mark all as read</button>}
    >
      <NotificationItems items={notifications} />
    </PanelPage>
  );
}
