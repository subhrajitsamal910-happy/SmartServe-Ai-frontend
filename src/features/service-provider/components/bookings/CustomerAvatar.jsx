import { useState } from "react";
import amit from "../../../../assets/images/provider/manage-bookings/customer-amit.webp";
import priya from "../../../../assets/images/provider/manage-bookings/customer-priya.webp";
import rahul from "../../../../assets/images/provider/manage-bookings/customer-rahul.webp";
import sneha from "../../../../assets/images/provider/manage-bookings/customer-sneha.webp";
import b from "../../styles/ManageBookings.module.css";

const PORTRAITS = { amit, priya, rahul, sneha };

/** The customer's picture, or initials. The name is always shown next to it. */
export default function CustomerAvatar({ customer }) {
  const [failed, setFailed] = useState(false);
  const src = PORTRAITS[customer.portrait];
  if (src && !failed) return <img src={src} alt="" width="46" height="46" className={b.avatar} onError={() => setFailed(true)} />;
  const initials = customer.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  return <span className={b.avatar} aria-hidden="true">{initials}</span>;
}
