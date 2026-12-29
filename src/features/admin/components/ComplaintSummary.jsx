import { StatusTag } from "./ComplaintTags";
import CustomerAvatar from "./CustomerAvatar";
import c from "../styles/AdminComplaints.module.css";

/** Names the customer and complaint an action applies to. */
export default function ComplaintSummary({ complaint }) {
  return (
    <div className={c.summary}>
      <CustomerAvatar complaint={complaint} />
      <span>
        <strong>{complaint.customerName}</strong>
        <small>#{complaint.id} · {complaint.issue}</small>
      </span>
      <StatusTag status={complaint.status} />
    </div>
  );
}
