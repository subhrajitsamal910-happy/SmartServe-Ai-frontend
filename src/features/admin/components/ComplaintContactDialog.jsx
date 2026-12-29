import { useRef, useState } from "react";
import { firstName } from "../utils/format";
import ComplaintSummary from "./ComplaintSummary";
import Dialog from "./Dialog";
import FormField from "./FormField";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

export default function ComplaintContactDialog({ complaint, onClose }) {
  const [draft, setDraft] = useState(
    `Hello ${firstName(complaint.customerName)},\n\nWe are following up on complaint #${complaint.id} about "${complaint.issue}". Could you tell us a good time to talk?\n\nSmart Serve AI Support`,
  );
  const [feedback, setFeedback] = useState("");
  const boxRef = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setFeedback("Draft copied.");
    } catch {
      boxRef.current.querySelector("textarea").select();
      setFeedback("Copying is blocked here. The draft is selected, so press Ctrl+C to copy it.");
    }
  };

  return (
    <Dialog
      title="Contact Customer"
      icon="mail"
      keepOnBackdrop
      onClose={onClose}
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={onClose}>Close</button>
          <button type="button" className={s.primaryButton} onClick={copy}><Icon name="copy" size={16} /> Copy draft</button>
        </>
      }
    >
      <ComplaintSummary complaint={complaint} />
      <dl className={s.details}>
        <div><dt>Demo email</dt><dd>{complaint.customerEmail || "Not available"}</dd></div>
      </dl>
      <div ref={boxRef} className={c.dialogForm}>
        <FormField
          label="Follow-up draft"
          as="textarea"
          rows="8"
          value={draft}
          hint="Nothing is sent from here. Copy the text to use it elsewhere."
          onChange={(event) => {
            setDraft(event.target.value);
            setFeedback("");
          }}
        />
      </div>
      <p className={c.feedback} role="status">{feedback}</p>
    </Dialog>
  );
}
