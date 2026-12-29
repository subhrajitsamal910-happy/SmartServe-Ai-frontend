import { isEmail, normaliseMobile } from "../../admin/utils/validation.js";
import { cleanText } from "./providerSchedule.js";

/* ---------- Details that the provider may edit ---------- */

const text = (label, min, max) => (value) => {
  const { length } = cleanText(value);
  if (length >= min && length <= max) return "";
  return min === 0 ? `Use at most ${max} characters for the ${label}.` : `Enter ${label} of ${min} to ${max} characters.`;
};

const RULES = {
  name: text("a name", 2, 60),
  email: (value) => (isEmail(value) ? "" : "Enter a valid email address."),
  mobile: (value) => (normaliseMobile(value) ? "" : "Enter a valid 10-digit mobile number."),
  businessName: text("a business name", 2, 80),
  businessType: text("a business type", 2, 60),
  businessDescription: text("description", 0, 160),
  address: text("an address", 5, 160),
  city: text("a city", 2, 60),
  state: (value) => (value ? "" : "Choose a state."),
  pinCode: (value) => (/^[1-9]\d{5}$/.test(value.trim()) ? "" : "Enter a valid 6-digit PIN code."),
};
export const EDITABLE = Object.keys(RULES);

const normalize = (field, value) => (field === "mobile" ? (normaliseMobile(value) ?? value.trim()) : cleanText(value));

/** The edited fields only. Everything else, such as verification or tax details, is never sent. */
export function changedFields(saved, values) {
  const changes = {};
  for (const field of EDITABLE) {
    const value = normalize(field, values[field]);
    if (value !== (saved[field] ?? "")) changes[field] = value;
  }
  return changes;
}

/** { field: message } of the edited fields. An untouched field never blocks saving. */
export function profileErrors(saved, values) {
  const errors = {};
  for (const [field, value] of Object.entries(changedFields(saved, values))) {
    const problem = RULES[field](value);
    if (problem) errors[field] = problem;
  }
  return errors;
}

export const maskMobile = (mobile) => (/^\d{10}$/.test(mobile ?? "") ? `+91 ${mobile.slice(0, 2)}••• ••${mobile.slice(-3)}` : mobile || "Not added");

/* ---------- Verification ---------- */

const VERIFICATION = {
  approved: { label: "Verified Provider", title: "Your documents are verified!", text: "You are all set to receive bookings." },
  pending: { label: "Verification Pending", title: "Your documents are being reviewed", text: "You can receive bookings after they are approved." },
  missing: { label: "Documents Missing", title: "Some documents are missing", text: "The review starts when all documents are there." },
  rejected: { label: "Not Verified", title: "Your documents were not approved", text: "Contact support to find out what needs to change." },
};
const UNKNOWN = { label: "Status Unavailable", title: "Verification status unavailable", text: "Please check again later." };

/** What to show for a verification status. Only "approved" is verified, and being active is a separate fact. */
export function verificationOf({ verification, businessActive }) {
  const known = Object.hasOwn(VERIFICATION, verification ?? "") ? VERIFICATION[verification] : UNKNOWN;
  const verified = verification === "approved";
  if (verified && !businessActive) return { ...known, verified, ready: false, title: "Your documents are verified", text: "Your business is inactive, so it cannot receive bookings." };
  return { ...known, verified, ready: verified };
}
