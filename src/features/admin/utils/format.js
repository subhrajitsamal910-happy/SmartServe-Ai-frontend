const numberFormat = new Intl.NumberFormat("en-IN");
const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long" });
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const formatNumber = (value) => numberFormat.format(value);
export const formatCurrency = (value) => `₹${numberFormat.format(value)}`;

export const formatCompactCurrency = (value, digits = 1) => {
  if (value >= 100000) return `₹${Number((value / 100000).toFixed(digits))}L`;
  if (value >= 1000) return `₹${Number((value / 1000).toFixed(digits))}K`;
  return `₹${value}`;
};

const localDate = (value) => {
  const [year, month, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const formatDate = (value) => dateFormat.format(localDate(value));
export const formatMonth = (value) => monthFormat.format(localDate(value));
export const formatMonthYear = (value) => `${formatMonth(value)} ${value.slice(0, 4)}`;

export function formatRelativeTime(time, now) {
  const minutes = Math.floor((now - time) / 60000);
  if (minutes < 1) return "Just now";
  const plural = (count, unit) => `${count} ${unit}${count === 1 ? "" : "s"} ago`;
  if (minutes < 60) return plural(minutes, "min");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, "hour");
  return plural(Math.floor(hours / 24), "day");
}

const longDate = new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "short", year: "numeric" });
const clockTime = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit" });

/** "Jan 01, 2025" */
export const formatLongDate = (value) => longDate.format(new Date(value));
/** "Dec 28, 2026 • 10:24 AM" */
export const formatDateTime = (value) => `${formatLongDate(value)} • ${clockTime.format(new Date(value))}`;

const indiaDate = new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const indiaTime = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Complaint dates always use Indian time: "Dec 28, 2026" and "Dec 28, 2026 • 09:00 AM". */
export const formatIndiaDate = (value) => indiaDate.format(new Date(value));
export const formatIndiaDateTime = (value) => `${formatIndiaDate(value)} • ${indiaTime.format(new Date(value))}`;

export const formatMobile = (digits) => `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
export const firstName = (name) => name.trim().split(/\s+/)[0];
