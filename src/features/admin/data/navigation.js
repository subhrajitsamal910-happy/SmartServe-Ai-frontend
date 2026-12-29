// Sidebar items. `to` is a real route; items without a page yet open a `panel`.
// When a management page is built, replace its `panel` with `to`.
export const DASHBOARD_ROUTE = "/admin/dashboard";
export const PROFILE_ROUTE = "/admin/profile";
export const PAYMENTS_ROUTE = "/admin/payments";
export const COMPLAINTS_ROUTE = "/admin/complaints";
export const REPORTS_ROUTE = "/admin/reports";
export const PROVIDERS_ROUTE = "/admin/providers";
export const PROVIDER_VERIFICATION_ROUTE = "/admin/provider-verification";

export const SERVICE_CATEGORIES_ROUTE = "/admin/service-categories";

export const NAV_ITEMS = [
  { label: "Dashboard", icon: "home", to: DASHBOARD_ROUTE },
  { label: "Customer Management", icon: "users", panel: { type: "records", entity: "customers" } },
  { label: "Provider Management", icon: "provider", to: PROVIDERS_ROUTE },
  {
    label: "Provider Verification",
    icon: "shield",
    badge: "pendingProviders",
    to: PROVIDER_VERIFICATION_ROUTE,
  },
  { label: "Service Categories", icon: "grid", to: SERVICE_CATEGORIES_ROUTE },
  { label: "Service Management", icon: "wrench", panel: { type: "records", entity: "services" } },
  { label: "Booking Management", icon: "calendar", panel: { type: "records", entity: "bookings" } },
{
  label: "Payment Management",  icon: "wallet",badge: "flaggedPayments",  to: PAYMENTS_ROUTE,
  
},  { label: "Complaint Management", icon: "headset", badge: "unreadComplaints", to: COMPLAINTS_ROUTE },
  { label: "Reports & Analytics", icon: "chart", to: REPORTS_ROUTE },
  { label: "Settings", icon: "settings", to: PROFILE_ROUTE },
];

export const PROFILE_ITEM = { label: "Admin Profile", icon: "user", to: PROFILE_ROUTE };

export const LOGOUT_ITEM = { label: "Logout", icon: "logout", panel: { type: "logout" } };

// Icon and colour for each activity / notification type.
export const EVENT_TYPES = {
  provider: { label: "Registrations", icon: "userPlus", tone: "green" },
  booking: { label: "Bookings", icon: "calendar", tone: "purple" },
  payment: { label: "Payments", icon: "wallet", tone: "orange" },
  verification: { label: "Verifications", icon: "shield", tone: "blue" },
  complaint: { label: "Complaints", icon: "alert", tone: "red" },
  service: { label: "Services", icon: "wrench", tone: "purple" },
};
