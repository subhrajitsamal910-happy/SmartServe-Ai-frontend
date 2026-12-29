import useForm from "../hooks/useForm";
import { requireFields } from "../utils/validation";
import ComplaintSummary from "./ComplaintSummary";
import ComplaintThread from "./ComplaintThread";
import Dialog from "./Dialog";
import FormField from "./FormField";
import FormFooter from "./FormFooter";
import s from "../styles/AdminDashboard.module.css";

/** `draft` restores unsaved text for this complaint; `onDraft` stores it. */
export default function ComplaintReplyDialog({ complaint, draft, onDraft, onSave, onCancel, onClose }) {
  const form = useForm({
    initial: draft ?? { text: "" },
    validate: (values) => requireFields(values, { text: "Reply" }),
    onSubmit: (values) => onSave(values.text),
  });
  const field = form.bind("text");

  return (
    <Dialog title="Reply to Complaint" icon="reply" keepOnBackdrop onClose={onClose}>
      <ComplaintSummary complaint={complaint} />
      <h3 className={s.subheading}>Previous messages</h3>
      <ComplaintThread complaint={complaint} />
      <form {...form.formProps} className={s.formGrid}>
        <FormField
          {...field}
          label="Your reply"
          as="textarea"
          wide
          maxLength="1000"
          hint="Demo only. This saves the reply in this browser and does not send it."
          onChange={(event) => {
            field.onChange(event);
            onDraft({ text: event.target.value });
          }}
        />
        <FormFooter form={form} submitLabel="Save demo reply" onCancel={onCancel} />
      </form>
    </Dialog>
  );
}
