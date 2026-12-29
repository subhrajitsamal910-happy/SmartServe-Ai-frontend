import { CLOSED_STATUSES, COMPLAINT_STATUSES } from "../data/complaintData";
import useForm from "../hooks/useForm";
import ComplaintSummary from "./ComplaintSummary";
import Dialog from "./Dialog";
import FormField from "./FormField";
import FormFooter from "./FormFooter";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

const NOTE_LABELS = { Resolved: "Resolution note", Rejected: "Rejection reason" };

export default function ComplaintStatusDialog({ complaint, draft, onDraft, onSave, onCancel, onClose }) {
  const isReopening = (status) => CLOSED_STATUSES.includes(complaint.status) && status && !CLOSED_STATUSES.includes(status);

  const form = useForm({
    initial: draft ?? { status: "", note: "", confirmed: false },
    validate: ({ status, note, confirmed }) => {
      if (!status) return { status: "Choose a new status." };
      if (NOTE_LABELS[status] && !note.trim()) return { note: `${NOTE_LABELS[status]} is required.` };
      if (isReopening(status) && !confirmed) return { confirmed: "Confirm that you want to reopen this complaint." };
      return {};
    },
    onSubmit: ({ status, note }) => onSave(status, note),
  });

  const change = (field, value) => {
    form.setValue(field, value);
    onDraft({ ...form.values, [field]: value });
  };
  const { status } = form.values;
  const confirmError = form.bind("confirmed").error;

  return (
    <Dialog title="Update Status" icon="edit" keepOnBackdrop onClose={onClose}>
      <ComplaintSummary complaint={complaint} />
      <form {...form.formProps} className={`${s.formGrid} ${c.dialogForm}`}>
        <p className={c.currentStatus}>Current status: <strong>{complaint.status}</strong></p>
        <FormField
          {...form.bind("status")}
          label="New status"
          wide
          options={COMPLAINT_STATUSES.filter((option) => option !== complaint.status)}
          placeholder="Select a status"
          onChange={(event) => change("status", event.target.value)}
        />
        <FormField
          {...form.bind("note")}
          label={NOTE_LABELS[status] ?? "Note (optional)"}
          as="textarea"
          wide
          maxLength="500"
          onChange={(event) => change("note", event.target.value)}
        />
        {isReopening(status) && (
          <div className={s.fieldWide}>
            <label className={c.confirm}>
              <input
                type="checkbox"
                name="confirmed"
                checked={form.values.confirmed}
                aria-invalid={Boolean(confirmError)}
                onChange={(event) => change("confirmed", event.target.checked)}
              />
              Yes, reopen this {complaint.status.toLowerCase()} complaint
            </label>
            {confirmError && <p className={s.fieldError} role="alert">{confirmError}</p>}
          </div>
        )}
        <FormFooter form={form} submitLabel="Update Status" onCancel={onCancel} />
      </form>
    </Dialog>
  );
}
