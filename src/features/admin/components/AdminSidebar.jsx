import { NavLink } from "react-router-dom";
import logo from "../../../assets/images/smart-serve-logo.webp";
import { LOGOUT_ITEM, NAV_ITEMS } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

export default function AdminSidebar({ open, onClose }) {
  const { data, openPanel } = useDashboard();
 const badges = {
  // Pending provider verification count

  pendingProviders: data.providers.filter(
    (p) => p.status === "Pending"
  ).length,

  // Payments requiring review

  flaggedPayments: data.payments.filter(
    (p) => p.flagged
  ).length,

  // Unread complaint count

  unreadComplaints: data.complaints.filter(
    (c) => c.unread
  ).length,
};

  const renderItem = (item) => {
    const count = item.badge ? badges[item.badge] : 0;
    const content = (
      <>
        <Icon name={item.icon} size={19} />
        <span className={s.navLabel}>{item.label}</span>
        {count > 0 && (
          <span className={s.navBadge}>
            {count}
            <span className={s.srOnly}> new</span>
          </span>
        )}
      </>
    );

    return item.to ? (
      <NavLink
        key={item.label}
        to={item.to}
        title={item.label}
        onClick={onClose}
        className={({ isActive }) => `${s.navItem} ${isActive ? s.navActive : ""}`}
      >
        {content}
      </NavLink>
    ) : (
      <button
        key={item.label}
        type="button"
        title={item.label}
        className={s.navItem}
        onClick={() => {
          onClose();
          openPanel(item.panel);
        }}
      >
        {content}
      </button>
    );
  };

  return (
    <>
      <aside id="admin-sidebar" className={`${s.sidebar} ${open ? s.sidebarOpen : ""}`}>
        <div className={s.brand}>
          <img src={logo} alt="" width="384" height="334" />
          <div className={s.brandText}>
            <strong>Smart Serve AI</strong>
            <span>Connect • Hire • Grow</span>
          </div>
        </div>
        <nav className={s.nav} aria-label="Admin">
          {NAV_ITEMS.map(renderItem)}
        </nav>
        <div className={s.sidebarFooter}>{renderItem(LOGOUT_ITEM)}</div>
      </aside>
      {open && <div className={s.scrim} onClick={onClose} aria-hidden="true" />}
    </>
  );
}
