import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import logo from "../../../assets/images/provider/active-services/smart-serve-logo.webp";
import Icon from "../../admin/components/Icon";
import { NAV_ITEMS } from "../data/navigation";
import { useProviderSchedule, useProviderUi } from "../hooks/useProviderSchedule";
import FilledIcon from "./FilledIcon";
import p from "../styles/ProviderLayout.module.css";

export default function ProviderSidebar({ open, onClose }) {
  const { bookings, notifications } = useProviderSchedule();
  const { confirmLogout } = useProviderUi();
  const closeButton = useRef(null);
  const badges = {
    pending: { count: bookings.filter((booking) => booking.status === "Pending").length, label: "pending requests" },
    unread: { count: notifications.filter((item) => !item.read).length, label: "unread" },
  };

  useEffect(() => {
    if (open) closeButton.current.focus();
  }, [open]);

  return (
    <>
      <aside id="provider-sidebar" className={p.sidebar} data-open={open || undefined}>
        <button ref={closeButton} type="button" className={p.closeMenu} aria-label="Close menu" onClick={onClose}><Icon name="close" /></button>
        <div className={p.brand}>
          <img src={logo} alt="" width="384" height="334" />
          <strong>Smart Serve AI</strong>
          <span>Connect • Hire • Grow</span>
        </div>
        <nav aria-label="Provider">
          {NAV_ITEMS.map(({ label, icon, to, badge }) => (
            <NavLink key={to} to={to} title={label} className={({ isActive }) => `${p.navItem} ${isActive ? p.navActive : ""}`} onClick={onClose}>
              <FilledIcon name={icon} size={21} />
              <span className={p.navLabel}>{label}</span>
              {badges[badge]?.count > 0 && (
                <b className={p.badge}>{badges[badge].count}<span className={p.srOnly}> {badges[badge].label}</span></b>
              )}
            </NavLink>
          ))}
        </nav>
        <div className={p.logout}>
          <button
            type="button"
            title="Logout"
            className={p.navItem}
            onClick={() => {
              onClose();
              confirmLogout();
            }}
          >
            <Icon name="logout" size={20} /><span className={p.navLabel}>Logout</span>
          </button>
        </div>
      </aside>
      {open && <div className={p.scrim} aria-hidden="true" onClick={onClose} />}
    </>
  );
}
