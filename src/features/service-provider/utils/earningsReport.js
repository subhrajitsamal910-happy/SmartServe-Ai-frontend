import { dailyEarnings, inPeriod, periodsOf, totalsOf } from "./earningsMetrics.js";

const HEADINGS = ["Date", "Total Bookings", "Completed", "Cancelled", "Credited (INR)", "Pending (INR)"];
const toRow = (label, { total, completed, cancelled, credited, pending }) => [label, total, completed, cancelled, credited / 100, pending / 100];

/** Rows of this month's report: every day up to today, then the total. */
export function monthlyReport(bookings, today) {
  const { month } = periodsOf(today);
  return {
    filename: `SmartServe-Earnings-${today.slice(0, 7)}.csv`,
    rows: [
      HEADINGS,
      ...dailyEarnings(bookings, month).map((day) => toRow(day.date, day)),
      toRow("Total", totalsOf(inPeriod(bookings, month))),
    ],
  };
}
