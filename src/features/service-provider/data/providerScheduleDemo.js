// Demo provider account. People, bookings and amounts are fictional test data.

import { customerOf } from "./demoCustomers.js";
import { completeProfile } from "./profileDemo.js";
import { createEarningsHistory } from "./earningsDemo.js";

/** The demo account's "today", so its week, bookings and earnings always agree. */
const DEMO_TODAY = "2025-12-29";
const PLACE = "Bhubaneswar, Odisha";

export const SERVICE_CATEGORIES = [
  "Plumbing", "Cleaning", "Electrical", "Car Services", "Pet Care", "Computer Repair", "Painting", "Catering", "Other",
];

const service = (id, name, category, description, rating, reviews, imageKey) => ({
  id, name, category, description, location: PLACE, rating, reviews, imageKey, imageId: "",
});

const open = (...hours) => ({
  status: "available",
  slots: hours.map((text) => {
    const [start, end] = text.split("-");
    return { start, end };
  }),
});
const paused = (...hours) => ({ ...open(...hours), status: "paused" });

export function createDemoState() {
  const services = [
    service("SRV1", "Plumbing Service", "Plumbing", "Fix leaks, install fittings & more", 4.8, 120, "plumbing"),
    service("SRV2", "Home Cleaning", "Cleaning", "Professional cleaning services", 4.7, 98, "home-cleaning"),
    service("SRV3", "Electrical Service", "Electrical", "Safe & reliable electrical work", 4.9, 75, "electrical"),
    service("SRV4", "Car Service", "Car Services", "Complete car care & service", 4.8, 110, "car-service"),
  ];

  const history = createEarningsHistory();

  const booking = ([id, serviceId, customer, date, start, end, amount, status]) => ({
    id, serviceId, customer, customerId: customerOf({ customer }).id, date, start, end, amount, status, location: PLACE,
    serviceName: services.find((item) => item.id === serviceId).name, // as booked; a later rename does not change it
  });

  return {
    version: 1,
    profile: completeProfile({
      name: "Rohit Kumar",
      role: "Service Provider",
      email: "rohit.kumar@example.com",
      mobile: "9876543210",
      location: PLACE,
      portrait: "rohit",
      timeZone: "Asia/Kolkata",
      clock: DEMO_TODAY,
    }),
    services,
    lastServiceNumber: services.length,
    schedule: {
      ...history.schedule,
      "2025-12-29": { SRV1: open("09:00-12:00"), SRV2: open("13:00-16:00"), SRV3: open("17:00-20:00"), SRV4: open("18:00-20:00") },
      "2025-12-30": { SRV1: open("10:00-13:00"), SRV2: open("14:00-17:00"), SRV3: open("17:30-20:00") },
      "2025-12-31": { SRV1: open("09:00-12:00"), SRV3: paused("13:00-16:00"), SRV4: open("17:00-20:00") },
      "2026-01-01": { SRV2: open("10:00-13:00"), SRV4: open("15:00-18:00") },
      "2026-01-02": { SRV1: open("09:00-12:00"), SRV2: open("13:00-16:00"), SRV3: open("17:00-20:00") },
      "2026-01-03": { SRV2: open("09:00-12:00"), SRV4: open("12:30-16:00") },
    },
    bookings: [...history.bookings, ...[
      ["BK3001", "SRV1", "Amit Sharma", DEMO_TODAY, "09:00", "10:00", 1000, "Completed"],
      ["BK3002", "SRV1", "Neha Verma", DEMO_TODAY, "10:30", "11:30", 1500, "Completed"],
      ["BK3003", "SRV2", "Ritika Das", DEMO_TODAY, "13:00", "14:00", 1500, "Completed"],
      ["BK3004", "SRV2", "Sanjay Patel", DEMO_TODAY, "14:30", "15:30", 2000, "Completed"],
      ["BK3005", "SRV3", "Karan Mehta", DEMO_TODAY, "17:00", "17:30", 1200, "Completed"],
      ["BK3006", "SRV3", "Anjali Nair", DEMO_TODAY, "17:30", "18:00", 1300, "Completed"],
      ["BK3007", "SRV4", "Riya Mishra", DEMO_TODAY, "18:00", "19:00", 2000, "Completed"],
      ["BK3008", "SRV4", "Arun Sen", DEMO_TODAY, "19:00", "20:00", 2000, "Completed"],
      ["BK3009", "SRV2", "Meera Joshi", "2025-12-30", "14:00", "15:00", 1200, "Cancelled"],
      ["BK3010", "SRV1", "Diya Patnaik", "2025-12-31", "10:00", "11:00", 1000, "Confirmed"],
      ["BK3011", "SRV1", "Sahil Jain", "2026-01-02", "10:00", "11:00", 1100, "Pending"],
      ["BK3012", "SRV2", "Leena Paul", "2026-01-03", "10:00", "11:30", 1600, "Pending"],
      ["BK3013", "SRV4", "Rohan Dash", "2026-01-03", "14:00", "15:00", 1900, "Pending"],
    ].map(booking)],
    notifications: [
      { id: "PN3", title: "Booking confirmed", message: "Diya Patnaik booked Plumbing Service for Wednesday.", date: DEMO_TODAY, read: false, bookingId: "BK3010" },
      { id: "PN2", title: "Ratings updated", message: "Home Cleaning is now rated 4.7 by 98 customers.", date: DEMO_TODAY, read: false, to: "reviews" },
      { id: "PN1", title: "Booking cancelled", message: "Meera Joshi cancelled Home Cleaning for Tuesday.", date: "2025-12-28", read: false, bookingId: "BK3009" },
    ],
    settings: { hours: "12" },
  };
}
