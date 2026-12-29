export const PROVIDER_ROOT = "/service-provider";
export const ACTIVE_SERVICES_ROUTE = `${PROVIDER_ROOT}/active-services`;
export const BOOKINGS_ROUTE = `${PROVIDER_ROOT}/booking-management`;
export const EARNINGS_ROUTE = `${PROVIDER_ROOT}/earnings`;
export const NOTIFICATIONS_ROUTE = `${PROVIDER_ROOT}/notifications`;
export const PROFILE_ROUTE = `${PROVIDER_ROOT}/profile`;
export const REVIEWS_ROUTE = `${PROVIDER_ROOT}/reviews`;
export const SERVICES_ROUTE = `${PROVIDER_ROOT}/services`;
export const SETTINGS_ROUTE = `${PROVIDER_ROOT}/settings`;

export const NAV_ITEMS = [
  { label: "Dashboard", icon: "home", to: `${PROVIDER_ROOT}/dashboard` },
  { label: "My Profile", icon: "user", to: PROFILE_ROUTE },
  { label: "My Services", icon: "wrench", to: SERVICES_ROUTE },
  { label: "Manage Bookings", icon: "calendar", to: BOOKINGS_ROUTE, badge: "pending" },
  { label: "Active Services", icon: "calendarCheck", to: ACTIVE_SERVICES_ROUTE },
  { label: "Earnings", icon: "wallet", to: EARNINGS_ROUTE },
  { label: "Reviews", icon: "star", to: REVIEWS_ROUTE },
  { label: "Notifications", icon: "bell", to: NOTIFICATIONS_ROUTE, badge: "unread" },
  { label: "Settings", icon: "settings", to: SETTINGS_ROUTE },
];

/** Address of My Services, filtered by { service: ID } or { category }. */
export const serviceLink = (filter) => `${SERVICES_ROUTE}?${new URLSearchParams(filter)}`;

/** Address of a day on the Active Services page. */
export const dayLink = (date) => `${ACTIVE_SERVICES_ROUTE}?date=${date}`;
