import { createProviderList, DEMO_TRENDS } from "./providerData.js";

// Demo data for the Super Admin dashboard.
// Totals shown on the dashboard are derived from this data, never typed into JSX:
//   total bookings / revenue = sum of `monthly`, rankings = `services[].bookings`.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const SERVICE_CATEGORIES = [
  "Plumbing",
  "Cleaning",
  "Electrical",
  "Car Services",
  "Pet Care",
  "Computer Repair",
  "Painting",
  "Catering",
];

export const PERIOD_OPTIONS = [
  { value: 3, label: "Last 3 Months" },
  { value: 6, label: "Last 6 Months" },
  { value: 12, label: "Last 12 Months" },
];

// Fixed colour per segment so a colour always means the same group.
export const PLATFORM_SEGMENTS = [
  { key: "customers", name: "Customers", value: 68, color: "#5726D4" },
  { key: "providers", name: "Providers", value: 24, color: "#4263EB" },
  { key: "others", name: "Others", value: 8, color: "#C4B0F7" },
];

const monthly = [
  { month: "2026-01", bookings: 780, revenue: 51000 },
  { month: "2026-02", bookings: 820, revenue: 54000 },
  { month: "2026-03", bookings: 900, revenue: 60000 },
  { month: "2026-04", bookings: 940, revenue: 63000 },
  { month: "2026-05", bookings: 1000, revenue: 68000 },
  { month: "2026-06", bookings: 1040, revenue: 71000 },
  { month: "2026-07", bookings: 980, revenue: 65000 },
  { month: "2026-08", bookings: 1120, revenue: 77000 },
  { month: "2026-09", bookings: 1080, revenue: 74000 },
  { month: "2026-10", bookings: 1290, revenue: 90000 },
  { month: "2026-11", bookings: 1370, revenue: 95000 },
  { month: "2026-12", bookings: 1540, revenue: 107000 },
];

const service = (id, name, category, bookings, price, duration, description) => ({
  id,
  name,
  category,
  bookings,
  price,
  duration,
  description,
  status: "Active",
});

const services = [
  service("SV101", "Plumbing Service", "Plumbing", 2850, 499, "1 hour", "Leak repair, fittings and pipe installation."),
  service("SV102", "Home Cleaning", "Cleaning", 2540, 1200, "3 hours", "Full home deep cleaning."),
  service("SV103", "Electrical Service", "Electrical", 1980, 399, "1 hour", "Wiring, switches and appliance fitting."),
  service("SV104", "Car Service", "Car Services", 1540, 1999, "4 hours", "Doorstep car wash and periodic servicing."),
  service("SV105", "Pet Care", "Pet Care", 1200, 799, "2 hours", "Grooming, walking and pet sitting."),
  service("SV106", "Computer Repair", "Computer Repair", 980, 599, "2 hours", "Laptop and desktop diagnosis and repair."),
  service("SV107", "House Painting", "Painting", 890, 4999, "2 days", "Interior and exterior painting."),
  service("SV108", "Event Catering", "Catering", 880, 8999, "6 hours", "Catering for home and office events."),
];

const customers = [
  ["CU8250", "Amit Sharma", "amit.sharma@example.com", "9876500011", "Bhubaneswar", 14],
  ["CU8249", "Neha Verma", "neha.verma@example.com", "9876500012", "Cuttack", 9],
  ["CU8248", "Sanjay Patel", "sanjay.patel@example.com", "9876500013", "Pune", 6],
  ["CU8247", "Ritika Das", "ritika.das@example.com", "9876500014", "Kolkata", 11],
  ["CU8246", "Karan Mehta", "karan.mehta@example.com", "9876500015", "Mumbai", 4],
  ["CU8245", "Anjali Nair", "anjali.nair@example.com", "9876500016", "Bengaluru", 7],
].map(([id, name, email, mobile, city, bookings]) => ({
  id,
  name,
  email,
  mobile,
  city,
  bookings,
  status: "Active",
}));

const provider = (id, name, email, mobile, category, serviceName, experience, city, address, status) => ({
  id,
  name,
  email,
  mobile,
  category,
  service: serviceName,
  experience,
  city,
  address,
  status,
});

/** The dashboard's original sample providers. */
export const ORIGINAL_PROVIDERS = [
  provider("PR1240", "Rohit Plumbing Service", "rohit.plumbing@example.com", "9876511101", "Plumbing", "Plumbing Service", 6, "Bhubaneswar", "Saheed Nagar", "Pending"),
  provider("PR1239", "BrightSpark Electricals", "brightspark@example.com", "9876511102", "Electrical", "Electrical Service", 8, "Cuttack", "Badambadi", "Pending"),
  provider("PR1238", "Happy Paws Pet Care", "happypaws@example.com", "9876511103", "Pet Care", "Pet Care", 3, "Pune", "Kothrud", "Pending"),
  provider("PR1237", "Priya Home Cleaning", "priya.cleaning@example.com", "9876511104", "Cleaning", "Home Cleaning", 5, "Bhubaneswar", "Patia", "Verified"),
  provider("PR1236", "AutoCare Express", "autocare@example.com", "9876511105", "Car Services", "Car Service", 10, "Mumbai", "Andheri East", "Verified"),
  provider("PR1235", "FixIt Computers", "fixit@example.com", "9876511106", "Computer Repair", "Computer Repair", 7, "Bengaluru", "Indiranagar", "Verified"),
];

const booking = (id, customer, serviceName, providerName, date, amount, status) => ({
  id,
  customer,
  service: serviceName,
  provider: providerName,
  date,
  amount,
  status,
});

const bookings = [
  booking("BK12458", "Neha Verma", "Home Cleaning", "Priya Home Cleaning", "2026-12-28", 1200, "Pending"),
  booking("BK12457", "Amit Sharma", "Plumbing Service", "Rohit Plumbing Service", "2026-12-27", 1250, "Confirmed"),
  booking("BK12456", "Sanjay Patel", "Car Service", "AutoCare Express", "2026-12-26", 1999, "Completed"),
  booking("BK12455", "Ritika Das", "Electrical Service", "BrightSpark Electricals", "2026-12-24", 799, "Completed"),
  booking("BK12454", "Karan Mehta", "Pet Care", "Happy Paws Pet Care", "2026-12-22", 799, "Confirmed"),
  booking("BK12453", "Anjali Nair", "Computer Repair", "FixIt Computers", "2026-12-20", 599, "Completed"),
  booking("BK12452", "Amit Sharma", "Home Cleaning", "Priya Home Cleaning", "2026-12-18", 1200, "Completed"),
];

const payment = (id, customer, bookingId, amount, method, date, status) => ({
  id,
  customer,
  bookingId,
  amount,
  method,
  date,
  status,
});

const payments = [
  payment("PY9051", "Amit Sharma", "BK12457", 1250, "UPI", "2026-12-28", "Received"),
  payment("PY9050", "Sanjay Patel", "BK12456", 1999, "Card", "2026-12-26", "Received"),
  payment("PY9049", "Ritika Das", "BK12455", 799, "UPI", "2026-12-24", "Received"),
  payment("PY9048", "Karan Mehta", "BK12454", 799, "Net Banking", "2026-12-22", "Pending"),
  payment("PY9047", "Anjali Nair", "BK12453", 599, "UPI", "2026-12-20", "Received"),
];

/** Builds a fresh demo state; timestamps are relative to the moment of seeding. */
export function createSeedState(now = Date.now()) {
  const activity = (id, type, title, description, age, entity, recordId) => ({
    id,
    type,
    title,
    description,
    time: now - age,
    ref: { entity, id: recordId },
  });

  const activities = [
    activity("AC1", "provider", "New provider registered", "Rohit Plumbing Service", 2 * MINUTE, "providers", "PR1240"),
    activity("AC2", "booking", "New booking received", "Booking ID #BK12458", 5 * MINUTE, "bookings", "BK12458"),
    activity("AC3", "payment", "Payment received", "₹1,250 from Amit Sharma", 8 * MINUTE, "payments", "PY9051"),
    activity("AC4", "verification", "Provider verified", "Priya Home Cleaning", 12 * MINUTE, "providers", "PR1237"),
    activity("AC5", "complaint", "New complaint", "Regarding service quality", 15 * MINUTE, "complaints", "CMP001"),
    activity("AC6", "booking", "Booking completed", "Booking ID #BK12456", 3 * HOUR, "bookings", "BK12456"),
    activity("AC7", "payment", "Payment received", "₹1,999 from Sanjay Patel", 4 * HOUR, "payments", "PY9050"),
    activity("AC8", "complaint", "Complaint in progress", "Delayed response", DAY, "complaints", "CMP003"),
    activity("AC9", "service", "Service updated", "Computer Repair", 2 * DAY, "services", "SV106"),
  ];

  const notification = (id, type, title, message, age, read, ref) => ({
    id,
    type,
    title,
    message,
    time: now - age,
    read,
    ref,
  });

  const notifications = [
    notification("NT1", "provider", "Verification requested", "Rohit Plumbing Service is waiting for approval.", 2 * MINUTE, false, { entity: "providers", id: "PR1240" }),
    notification("NT2", "booking", "New booking", "Neha Verma booked Home Cleaning.", 5 * MINUTE, false, { entity: "bookings", id: "BK12458" }),
    notification("NT3", "payment", "Payment received", "₹1,250 received from Amit Sharma.", 8 * MINUTE, false, { entity: "payments", id: "PY9051" }),
    notification("NT4", "complaint", "New complaint", "Priya Das reported: Water leakage again.", 15 * MINUTE, false, { entity: "complaints", id: "CMP001" }),
    notification("NT5", "provider", "Verification requested", "BrightSpark Electricals is waiting for approval.", HOUR, false, { entity: "providers", id: "PR1239" }),
    notification("NT6", "complaint", "Complaint in progress", "CMP003 is being reviewed.", DAY, true, { entity: "complaints", id: "CMP003" }),
  ];

  return {
    totals: { customers: 8250 },
    growth: { customers: 12, providers: 10, bookings: 15, revenue: 18 },
    monthly,
    services,
    customers,
    providers: createProviderList(ORIGINAL_PROVIDERS),
    providerTrends: DEMO_TRENDS,
    providerListVersion: 1,
    bookings,
    payments,
    activities,
    notifications,
    platformStats: PLATFORM_SEGMENTS,
    settings: { provider: true, service: true, booking: true, complaint: true },
  };
}
