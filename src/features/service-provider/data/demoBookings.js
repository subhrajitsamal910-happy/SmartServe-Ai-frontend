// The booking reference account: 24 fictional bookings, kept apart from the main demo account.
import { DEMO_CUSTOMERS } from "./demoCustomers.js";
import { createDemoState } from "./providerScheduleDemo.js";

const TODAY = "2026-12-28";
const SERVICES = {
  SRV1: { serviceName: "Plumbing Service", description: "Fix leaks & install fittings", amount: 1200 },
  SRV2: { serviceName: "Home Cleaning", description: "Professional cleaning", amount: 1500 },
  SRV3: { serviceName: "Electrical Service", description: "Wiring & installation", amount: 1800 },
  SRV4: { serviceName: "Car Service", description: "Complete car care & service", amount: 2200 },
};
const PLACES = ["Saheed Nagar, Bhubaneswar", "Patia, Bhubaneswar", "Khandagiri, Bhubaneswar", "Jaydev Vihar, Bhubaneswar"];

const ROWS = [
  [1024, "CUS01", "SRV1", "2026-12-28", "10:00", "11:00", "Pending"],
  [1023, "CUS02", "SRV3", "2026-12-27", "14:00", "16:00", "Confirmed"],
  [1022, "CUS03", "SRV4", "2026-12-26", "09:00", "10:00", "Completed"],
  [1021, "CUS04", "SRV2", "2026-12-25", "13:00", "15:00", "Cancelled"],
  [1020, "CUS05", "SRV1", "2026-12-24", "09:30", "11:00", "Confirmed"],
  [1019, "CUS06", "SRV2", "2026-12-23", "11:00", "13:00", "Pending"],
  [1018, "CUS02", "SRV4", "2026-12-22", "15:00", "16:30", "Completed"],
  [1017, "CUS08", "SRV3", "2026-12-21", "10:00", "12:00", "Confirmed"],
  [1016, "CUS03", "SRV2", "2026-12-20", "14:00", "16:00", "Confirmed"],
  [1015, "CUS09", "SRV1", "2026-12-19", "09:00", "10:00", "Completed"],
  [1014, "CUS04", "SRV3", "2026-12-18", "16:00", "17:30", "Pending"],
  [1013, "CUS10", "SRV4", "2026-12-17", "10:30", "12:00", "Confirmed"],
  [1012, "CUS07", "SRV2", "2026-12-16", "13:00", "15:00", "Confirmed"],
  [1011, "CUS02", "SRV1", "2026-12-15", "09:00", "10:30", "Completed"],
  [1010, "CUS11", "SRV3", "2026-12-14", "17:00", "18:00", "Confirmed"],
  [1009, "CUS03", "SRV4", "2026-12-13", "11:00", "12:30", "Pending"],
  [1008, "CUS12", "SRV2", "2026-12-12", "10:00", "12:00", "Confirmed"],
  [1007, "CUS05", "SRV3", "2026-12-11", "14:30", "16:00", "Completed"],
  [1006, "CUS13", "SRV1", "2026-12-10", "09:00", "10:00", "Confirmed"],
  [1005, "CUS14", "SRV4", "2026-12-09", "15:00", "17:00", "Confirmed"],
  [1004, "CUS04", "SRV2", "2026-12-08", "12:00", "14:00", "Pending"],
  [1003, "CUS15", "SRV3", "2026-12-07", "10:00", "11:30", "Confirmed"],
  [1002, "CUS16", "SRV1", "2026-12-06", "13:00", "14:00", "Completed"],
  [1001, "CUS06", "SRV4", "2026-12-05", "16:00", "17:00", "Confirmed"],
];

export function createReferenceState() {
  const bookings = ROWS.map(([number, customerId, serviceId, date, start, end, status], index) => ({
    id: `BK-${number}`,
    customerId,
    customer: DEMO_CUSTOMERS.find((item) => item.id === customerId).name,
    serviceId,
    ...SERVICES[serviceId],
    date, start, end, status,
    location: PLACES[index % PLACES.length],
    ...(status === "Completed" && { payment: "Paid" }),
    ...(number === 1024 && { notes: "The kitchen tap is leaking. Please call at the gate." }),
    ...(number === 1021 && { cancelReason: "The customer is travelling on this day." }),
  }));
  const schedule = {};
  for (const { date, serviceId, start, end } of bookings) schedule[date] = { [serviceId]: { status: "available", slots: [{ start, end }] } };

  const state = createDemoState();
  return {
    ...state,
    profile: { ...state.profile, clock: TODAY },
    bookings,
    schedule,
    notifications: [
      { id: "RN3", title: "New booking request", message: "Priya Sharma asked for Plumbing Service today.", date: TODAY, read: false, bookingId: "BK-1024" },
      { id: "RN2", title: "Booking confirmed", message: "Amit Sharma's Electrical Service is confirmed.", date: "2026-12-26", read: false, bookingId: "BK-1023" },
      { id: "RN1", title: "Booking cancelled", message: "Rahul Mehta cancelled Home Cleaning.", date: "2026-12-24", read: true, bookingId: "BK-1021" },
    ],
  };
}
