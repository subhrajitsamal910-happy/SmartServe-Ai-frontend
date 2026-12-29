import { useDashboard } from "../hooks/useDashboard";
import s from "../styles/AdminDashboard.module.css";

export default function FormFooter({ form, submitLabel, onCancel }) {
  const { closePanel } = useDashboard();
  return (
    <div className={s.formFooter}>
      {form.formError && (
        <p className={s.formError} role="alert">
          {form.formError}
        </p>
      )}
      <button type="button" className={s.secondaryButton} onClick={onCancel ?? closePanel}>
        Cancel
      </button>
      <button type="submit" className={s.primaryButton} disabled={form.submitting}>
        {form.submitting ? "Saving..." : submitLabel}
      </button>
    </div>
  );
}
