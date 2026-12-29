import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Icon from "../../admin/components/Icon";
import useDismiss from "../../admin/hooks/useDismiss";
import { BOOKINGS_ROUTE, EARNINGS_ROUTE, NOTIFICATIONS_ROUTE, PROFILE_ROUTE, SETTINGS_ROUTE } from "../data/navigation";
import { useProviderSchedule, useProviderUi } from "../hooks/useProviderSchedule";
import { markRead } from "../services/providerScheduleService";
import { plural } from "../utils/providerSchedule";
import BookingSearch from "./BookingSearch";
import BookingHeaderSearch from "./bookings/BookingHeaderSearch";
import EarningsSearch from "./earnings/EarningsSearch";
import FilledIcon from "./FilledIcon";
import NotificationItems from "./NotificationItems";
import ProviderAvatar from "./ProviderAvatar";
import ServiceSearch from "./ServiceSearch";
import p from "../styles/ProviderLayout.module.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function Bell() {
  const { bookings, notifications } = useProviderSchedule();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const pending = bookings.filter((booking) => booking.status === "Pending").length;
  const unread = notifications.filter((item) => !item.read).length;

  return (
    <div className={p.menuWrap} ref={ref}>
      <button type="button" className={p.bell} aria-label={`Notifications, ${unread} new`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <FilledIcon name="bell" size={25} />
        {unread > 0 && <b className={p.badge}>{unread}</b>}
      </button>
      {open && (
        <div className={`${p.popover} ${p.notices}`} role="group" aria-label="Notifications">
          <header>
            <h2>Notifications</h2>
            <button type="button" className={p.textButton} disabled={unread === 0} onClick={() => markRead()}>Mark all read</button>
          </header>
          {pending > 0 && (
            <Link to={`${BOOKINGS_ROUTE}?status=Pending`} className={p.alertLink} onClick={() => setOpen(false)}>
              <Icon name="calendar" size={18} />
              <span><strong>{plural(pending, "booking request")} waiting</strong><small>Accept or decline in Manage Bookings</small></span>
            </Link>
          )}
          <NotificationItems items={notifications.slice(0, 4)} onOpen={() => setOpen(false)} />
          <Link to={NOTIFICATIONS_ROUTE} className={p.popoverFooter} onClick={() => setOpen(false)}>View all notifications</Link>
        </div>
      )}
    </div>
  );
}

function ProfileMenu() {
  const { profile } = useProviderSchedule();
  const { confirmLogout } = useProviderUi();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const items = [
    { label: "My Profile", icon: "user", run: () => navigate(PROFILE_ROUTE) },
    { label: "Settings", icon: "settings", run: () => navigate(SETTINGS_ROUTE) },
    { label: "Logout", icon: "logout", run: confirmLogout },
  ];
  return (
    <div className={p.menuWrap} ref={ref}>
      <button type="button" className={p.profileButton} aria-expanded={open} aria-label={`Account menu of ${profile.name}`} onClick={() => setOpen(!open)}>
        <ProviderAvatar profile={profile} />
        <span className={p.profileText}><strong>{profile.name}</strong><small>{profile.role}</small></span>
        <Icon name="chevron" size={18} />
      </button>
      {open && (
        <ul className={`${p.popover} ${p.profileMenu}`}>
          {items.map(({ label, icon, run }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  run();
                }}
              >
                <Icon name={icon} size={18} /> {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Pages with a search of their own. The others find a booking from anywhere.
const PAGE_SEARCH = { [EARNINGS_ROUTE]: EarningsSearch, [BOOKINGS_ROUTE]: BookingHeaderSearch, [PROFILE_ROUTE]: ServiceSearch };

export default function ProviderHeader({ menuOpen, menuButton, onMenu }) {
  const { pathname } = useLocation();
  const Search = PAGE_SEARCH[pathname.replace(/\/$/, "")] ?? BookingSearch;
  return (
    <header className={p.header}>
      <button ref={menuButton} type="button" className={p.menuButton} aria-label="Open menu" aria-expanded={menuOpen} aria-controls="provider-sidebar" onClick={onMenu}>
        <Icon name="menu" size={24} />
      </button>
      <Search />
      <div className={p.headerActions}><ThemeToggle /><Bell /><ProfileMenu /></div>
    </header>
  );
}
