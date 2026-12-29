// Fictional customers of the demo accounts. Phone numbers are masked on purpose.
export const DEMO_CUSTOMERS = [
  ["CUS01", "Priya Sharma", "+91 98765 •••••", "priya"],
  ["CUS02", "Amit Sharma", "+91 91234 •••••", "amit"],
  ["CUS03", "Sneha Patnaik", "+91 99887 •••••", "sneha"],
  ["CUS04", "Rahul Mehta", "+91 96543 •••••", "rahul"],
  ["CUS05", "Neha Verma", "+91 90123 •••••"],
  ["CUS06", "Ritika Das", "+91 93456 •••••"],
  ["CUS07", "Sanjay Patel", "+91 94567 •••••"],
  ["CUS08", "Karan Mehta", "+91 95678 •••••"],
  ["CUS09", "Anjali Nair", "+91 97890 •••••"],
  ["CUS10", "Riya Mishra", "+91 98901 •••••"],
  ["CUS11", "Arun Sen", "+91 90987 •••••"],
  ["CUS12", "Meera Joshi", "+91 91098 •••••"],
  ["CUS13", "Diya Patnaik", "+91 92109 •••••"],
  ["CUS14", "Sahil Jain", "+91 93210 •••••"],
  ["CUS15", "Leena Paul", "+91 94321 •••••"],
  ["CUS16", "Rohan Dash", "+91 95432 •••••"],
].map(([id, name, phone, portrait = ""]) => ({ id, name, phone, portrait }));

/** The booking's customer. Demo bookings saved before customers had IDs are found by name. */
export function customerOf({ customerId, customer }) {
  const known = DEMO_CUSTOMERS.find((item) => (customerId ? item.id === customerId : item.name === customer));
  return { phone: "", portrait: "", ...known, name: customer };
}
