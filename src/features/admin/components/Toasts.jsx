import { useDashboard } from "../hooks/useDashboard";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

export default function Toasts() {
  const { toasts, dismissToast, openRecord } = useDashboard();
  return (
    <div className={s.toasts} role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`${s.toast} ${toast.tone === "error" ? s.toastError : ""}`}>
          <Icon name={toast.tone === "error" ? "alert" : "check"} size={18} />
          <span>{toast.message}</span>
          {toast.link && (
            <button
              type="button"
              className={s.toastLink}
              onClick={() => {
                dismissToast(toast.id);
                openRecord(toast.link.ref);
              }}
            >
              {toast.link.label}
            </button>
          )}
          <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss message">
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
