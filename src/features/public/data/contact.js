/**
 * Contact details in the footer of the home page. Only fill in verified details: null shows
 * "Coming soon", and social links without an address are left out.
 */
export const CONTACT = {
  office: null, // { name: "Company name", address: "Street, city, PIN, state, country" }
  phones: null, // [{ label: "Customer support", number: "+91 ..." }]
  emails: null, // ["name@company.com"]
  hours: null, // ["Every day, 24 hours", "Office: 10:00 AM - 5:00 PM"]
  social: { facebook: null, instagram: null, linkedin: null }, // full https:// addresses
};

/** Privacy Policy and Terms & Conditions belong here as soon as those pages exist. */
export const QUICK_LINKS = [
  { label: "About Us", to: "/#about" },
  { label: "Our Services", to: "/#services" },
  { label: "Contact Us", to: "/#contact" },
  { label: "Help & Support", to: "/customer/support" },
];
