import { useEffect } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { formatIndiaDateTime } from "../utils/format";
import ComplaintSummary from "./ComplaintSummary";
import { CategoryTag, PriorityTag } from "./ComplaintTags";
import ComplaintThread from "./ComplaintThread";
import Dialog from "./Dialog";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

export default function ComplaintDrawer({ id, onClose, onReply, onStatus }) {
  const { data, run } = useDashboard();
  const complaint = data.complaints.find((record) => record.id === id);
  const unread = complaint?.unread;

  useEffect(() => {
    if (unread) run((api) => api.markComplaintRead(id));
  }, [unread, id, run]);

  if (!complaint) {
    return (
      <Dialog title="Complaint Details" icon="headset" variant="drawer" onClose={onClose}>
        <p className={s.empty}>There is no complaint with the ID “{id}”.</p>
      </Dialog>
    );
  }

  return (
    <Dialog
      title={`Complaint #${complaint.id}`}
      icon="headset"
      variant="drawer"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={() => onStatus(id)}>Update Status</button>
          <button type="button" className={s.primaryButton} onClick={() => onReply(id)}>Reply</button>
        </>
      }
    >
      <ComplaintSummary complaint={complaint} />
      <dl className={s.details}>
        <div><dt>Provider</dt><dd>{complaint.providerName}{complaint.providerId && ` · #${complaint.providerId}`}</dd></div>
        <div><dt>Category</dt><dd><CategoryTag category={complaint.category} /></dd></div>
        <div><dt>Priority</dt><dd><PriorityTag priority={complaint.priority} /></dd></div>
        <div><dt>Created</dt><dd>{formatIndiaDateTime(complaint.createdAt)}</dd></div>
        {complaint.resolvedAt && <div><dt>Resolved</dt><dd>{formatIndiaDateTime(complaint.resolvedAt)}</dd></div>}
      </dl>

      <h3 className={s.subheading}>Issue</h3>
      <p className={c.issueText}>{complaint.description ?? complaint.issue}</p>

      <h3 className={s.subheading}>Conversation</h3>
      <ComplaintThread complaint={complaint} />

      <h3 className={s.subheading}>Status history</h3>
      {complaint.history.length === 0 ? (
        <p className={c.issueText}>No status changes recorded yet.</p>
      ) : (
        <ol className={c.history}>
          {complaint.history.map((entry) => (
            <li key={entry.at}>
              <strong>{entry.from} → {entry.to}</strong>
              <time dateTime={entry.at}>{formatIndiaDateTime(entry.at)}</time>
              {entry.note && <p>{entry.note}</p>}
              {entry.previousResolvedAt && <p>Previously resolved {formatIndiaDateTime(entry.previousResolvedAt)}</p>}
            </li>
          ))}
        </ol>
      )}
    </Dialog>
  );
}
