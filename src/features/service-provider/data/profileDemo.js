// Fictional business details of the demo accounts.

/** Used for details that a demo account saved earlier does not have yet. Saved values always win. */
export const DEMO_PROFILE = {
  tagline: "Your Trusted Service Partner",
  businessName: "Rohit Plumbing Service",
  businessType: "Plumbing Service",
  businessDescription: "Expert plumbing services for your home and office.",
  businessActive: true,
  gstMasked: "21•••••••••1Z5", // only this masked form is known here
  address: "Plot No. 456, Bapuji Nagar",
  pinCode: "751009",
  verification: "approved",
  avatarId: "",
  bannerKey: "plumbing",
  bannerId: "",
  revision: 0,
};

/** Fills in missing details. City and state come from the location the provider already saved. */
export function completeProfile(profile) {
  const [city, state = ""] = String(profile.location ?? "").split(",").map((part) => part.trim());
  return { ...DEMO_PROFILE, city, state, ...profile };
}
