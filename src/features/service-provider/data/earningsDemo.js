// Earlier bookings of the demo account, so that earnings have a history. All fictional.
// The current week's bookings are in providerScheduleDemo.js.

import { customerOf } from "./demoCustomers.js";

const PLACE = "Bhubaneswar, Odisha";
const NAMES = { SRV1: "Plumbing Service", SRV2: "Home Cleaning", SRV3: "Electrical Service", SRV4: "Car Service" };

const PAID = ["Completed", "Paid"];
const UNPAID = ["Completed", "Pending"];
const CANCELLED = ["Cancelled", ""];

const ROWS = [
  ["BK2801", "SRV4", "Arun Sen", "2025-10-08", "10:00", "12:00", 9815, PAID],
  ["BK2802", "SRV3", "Karan Mehta", "2025-10-21", "14:00", "16:00", 10000, PAID],
  ["BK2803", "SRV1", "Neha Verma", "2025-11-05", "09:00", "11:00", 10000, PAID],
  ["BK2804", "SRV2", "Ritika Das", "2025-11-14", "11:00", "13:00", 9500, PAID],
  ["BK2805", "SRV4", "Sahil Jain", "2025-11-24", "15:00", "17:00", 10585, PAID],
  ["BK2901", "SRV1", "Amit Sharma", "2025-12-22", "09:00", "11:00", 3500, PAID],
  ["BK2902", "SRV2", "Leena Paul", "2025-12-22", "13:00", "14:00", 1500, UNPAID],
  ["BK2903", "SRV3", "Anjali Nair", "2025-12-23", "10:00", "12:30", 4200, PAID],
  ["BK2904", "SRV4", "Riya Mishra", "2025-12-24", "11:00", "14:00", 5100, PAID],
  ["BK2905", "SRV2", "Sanjay Patel", "2025-12-25", "10:00", "13:00", 4800, PAID],
  ["BK2906", "SRV1", "Rohan Dash", "2025-12-25", "15:00", "16:00", 1200, CANCELLED],
  ["BK2907", "SRV1", "Diya Patnaik", "2025-12-26", "09:00", "11:00", 3000, PAID],
  ["BK2908", "SRV3", "Karan Mehta", "2025-12-26", "14:00", "16:00", 3200, PAID],
  ["BK2909", "SRV2", "Neha Verma", "2025-12-27", "09:00", "10:30", 1800, PAID],
  ["BK2910", "SRV1", "Arun Sen", "2025-12-27", "12:00", "13:30", 1900, PAID],
  ["BK2911", "SRV4", "Meera Joshi", "2025-12-27", "16:00", "17:30", 2000, PAID],
  ["BK2912", "SRV2", "Ritika Das", "2025-12-28", "09:00", "10:30", 1800, PAID],
  ["BK2913", "SRV3", "Sahil Jain", "2025-12-28", "11:30", "13:00", 2000, PAID],
  ["BK2914", "SRV4", "Amit Sharma", "2025-12-28", "14:30", "16:00", 2200, PAID],
  ["BK2915", "SRV1", "Leena Paul", "2025-12-28", "17:00", "18:00", 1000, CANCELLED],
];

/** Fresh copies of the earlier bookings, and working hours that contain them. */
export function createEarningsHistory() {
  const bookings = ROWS.map(([id, serviceId, customer, date, start, end, amount, [status, payment]]) => ({
    id, serviceId, serviceName: NAMES[serviceId], customer, customerId: customerOf({ customer }).id, date, start, end, amount, status, payment, location: PLACE,
    transactionId: payment === "Paid" ? id.replace("BK", "TXN") : "",
  }));
  const schedule = {};
  for (const { date, serviceId, start, end } of bookings) {
    schedule[date] ??= {};
    schedule[date][serviceId] = { status: "available", slots: [{ start, end }] };
  }
  return { bookings, schedule };
}
