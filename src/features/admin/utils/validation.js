export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** Returns the 10-digit Indian mobile number, or null when it is not valid. */
export function normaliseMobile(value) {
  const digits = value.replace(/[\s()-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Adds "<label> is required." for every blank field in `labels`. */
export function requireFields(values, labels) {
  const errors = {};
  for (const [field, label] of Object.entries(labels)) {
    if (!String(values[field] ?? "").trim()) errors[field] = `${label} is required.`;
  }
  return errors;
}
