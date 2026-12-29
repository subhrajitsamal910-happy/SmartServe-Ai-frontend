/**
 * Demo logins until the real sign-in service is connected. Everyone who opens the site can read
 * this file in the browser: never put a real password here, and delete it before going live.
 */
const DEMO_ACCOUNTS = [
  { email: "customer@gmail.com", password: "cust@123", dashboard: "/customer/dashboard" },
  { email: "provider@gmail.com", password: "prov@123", dashboard: "/service-provider/dashboard" },
  { email: "admin@gmail.com", password: "admi@123", dashboard: "/admin/dashboard" },
];

/** The dashboard that belongs to these details, or undefined when they are wrong. */
export function findDashboard(email, password) {
  const address = email.trim().toLowerCase();
  return DEMO_ACCOUNTS.find((account) => account.email === address && account.password === password)?.dashboard;
}
