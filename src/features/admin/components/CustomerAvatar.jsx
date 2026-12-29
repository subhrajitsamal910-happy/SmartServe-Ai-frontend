import amit from "../../../assets/images/complaints/customer-amit.webp";
import ankit from "../../../assets/images/complaints/customer-ankit.webp";
import priya from "../../../assets/images/complaints/customer-priya.webp";
import rahul from "../../../assets/images/complaints/customer-rahul.webp";
import sneha from "../../../assets/images/complaints/customer-sneha.webp";
import c from "../styles/AdminComplaints.module.css";

const PORTRAITS = { amit, ankit, priya, rahul, sneha };

/** The customer's own portrait, or initials when there is none. */
export default function CustomerAvatar({ complaint }) {
  const portrait = PORTRAITS[complaint.portrait];
  if (portrait) return <img className={c.avatar} src={portrait} alt="" width="192" height="192" />;
  const initials = complaint.customerName.split(" ").map((word) => word[0]).slice(0, 2).join("");
  return <span className={c.avatar} aria-hidden="true">{initials}</span>;
}
