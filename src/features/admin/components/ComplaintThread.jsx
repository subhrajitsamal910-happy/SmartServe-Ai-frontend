import { formatIndiaDateTime } from "../utils/format";
import c from "../styles/AdminComplaints.module.css";

export default function ComplaintThread({ complaint }) {
  return (
    <ol className={c.thread} aria-label="Conversation">
      <li>
        <strong>{complaint.customerName}</strong>
        <time dateTime={complaint.createdAt}>{formatIndiaDateTime(complaint.createdAt)}</time>
        <p>{complaint.issue}</p>
      </li>
      {complaint.replies.map((reply) => (
        <li key={reply.id} className={c.ownMessage}>
          <strong>{reply.author}</strong>
          <time dateTime={reply.at}>{formatIndiaDateTime(reply.at)}</time>
          <p>{reply.text}</p>
          <small>Saved locally, not sent</small>
        </li>
      ))}
    </ol>
  );
}
