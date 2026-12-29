import { useLocation } from "react-router-dom";

import {
  COMPLAINTS_ROUTE,
  PAYMENTS_ROUTE,
  PROVIDER_VERIFICATION_ROUTE,
  PROVIDERS_ROUTE,
  REPORTS_ROUTE,
  SERVICE_CATEGORIES_ROUTE,
} from "../data/navigation";

import CategorySearch from "./CategorySearch";

import ComplaintSearch from "./ComplaintSearch";

import PaymentSearch from "./PaymentSearch";

import ProviderSearch from "./ProviderSearch";

import ReportSearch from "./ReportSearch";

import GlobalSearch from "./GlobalSearch";

import Icon from "./Icon";

import NotificationDropdown from "./NotificationDropdown";

import ProfileDropdown from "./ProfileDropdown";

import s from "../styles/AdminDashboard.module.css";
import ThemeToggle from "../../../theme/ThemeToggle";

// ==========================================
// ADMIN HEADER COMPONENT
// ==========================================

export default function AdminHeader({
  menuOpen,
  onToggleMenu,
}) {
  // Get current page URL

  // A trailing slash opens the same page, so it must not change the search box.

  const pathname = useLocation().pathname.replace(/\/+$/, "");

  return (
    <header className={s.header}>

      {/* ================================== */}
      {/* MOBILE SIDEBAR TOGGLE BUTTON */}
      {/* ================================== */}

      <button
        type="button"
        className={s.menuButton}
        aria-label={
          menuOpen
            ? "Close menu"
            : "Open menu"
        }
        aria-expanded={menuOpen}
        aria-controls="admin-sidebar"
        onClick={onToggleMenu}
      >
        <Icon
          name="menu"
          size={24}
        />
      </button>

      {/* ================================== */}
      {/* DYNAMIC SEARCH BAR */}
      {/* ================================== */}

      {pathname === PAYMENTS_ROUTE ? (

        // Payment Management Search

        <PaymentSearch />

      ) : pathname === COMPLAINTS_ROUTE ? (

        // Complaint Management Search

        <ComplaintSearch
          label="Search all complaints"
          className={s.search}
        />

      ) : pathname === PROVIDERS_ROUTE || pathname === PROVIDER_VERIFICATION_ROUTE ? (

        // Provider Management and Verification Search

        <ProviderSearch
          label="Search providers"
          placeholder="Search providers…"
          className={s.search}
        />

      ) : pathname === SERVICE_CATEGORIES_ROUTE ? (

        // Service Category Management Search

        <CategorySearch
          label="Search categories"
          className={s.search}
        />

      ) : pathname === REPORTS_ROUTE ? (

        // Reports & Analytics Search

        <ReportSearch />

      ) : (

        // Default Dashboard Search

        <GlobalSearch />

      )}

      {/* ================================== */}
      {/* HEADER RIGHT SIDE ACTIONS */}
      {/* ================================== */}

      <div className={s.headerActions}>

        <ThemeToggle />

        {/* Notification Bell */}

        <NotificationDropdown />

        {/* Admin Profile Dropdown */}

        <ProfileDropdown />

      </div>

    </header>
  );
}