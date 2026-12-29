import { useRef, useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { formatIndiaDate, formatIndiaDateTime, formatMobile } from "../utils/format";
import { activeBookings, serviceSummary, statusLabel } from "../utils/providers";
import Dialog from "./Dialog";
import FormField from "./FormField";
import ProviderAvatar from "./ProviderAvatar";
import { ProviderRating, ProviderStatus } from "./ProviderTable";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminProviders.module.css";

// Buttons in the details view, by stored status: [action, label, style].
const DETAIL_ACTIONS = {
  Verified: [["delete", "Delete", "dangerButton"], ["suspend", "Suspend", "dangerButton"]],
  Pending: [["reject", "Reject", "dangerButton"], ["approve", "Approve", "primaryButton"]],
  Rejected: [["approve", "Approve", "primaryButton"]],
  Suspended: [["restore", "Reactivate", "primaryButton"]],
};

export function ProviderDetails({ id, onClose, onAction }) {
  const { data } = useDashboard();
  const provider = data.providers.find((item) => item.id === id);

  if (!provider) {
    return (
      <Dialog title="Provider Details" icon="provider" variant="drawer" onClose={onClose}>
        <p className={s.empty}>Provider “{id}” is no longer available. The record may have been deleted.</p>
      </Dialog>
    );
  }

  const bookings = data.bookings.filter((item) => item.provider === provider.name);
  const active = activeBookings(provider, data.bookings).length;
  const history = provider.statusHistory ?? [];
  const fields = [
    ["Mobile", <a href={`tel:+91${provider.mobile}`}>{formatMobile(provider.mobile)}</a>],
    ["Email", <a href={`mailto:${provider.email}`}>{provider.email}</a>],
    ["Category", provider.category],
    ["Services", serviceSummary(provider)],
    ["Rating", <ProviderRating provider={provider} />],
    ["Experience", `${provider.experience} ${Number(provider.experience) === 1 ? "year" : "years"}`],
    ["City", provider.city],
    ["Address", provider.address],
    ["Joined on", provider.joinedOn ? formatIndiaDate(provider.joinedOn) : "Not recorded"],
    ["Bookings", bookings.length === 0 ? "None" : `${bookings.length} (${active} active)`],
  ];

  return (
    <Dialog
      title="Provider Details"
      icon="provider"
      variant="drawer"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={() => onAction("edit", provider)}>Edit</button>
          {DETAIL_ACTIONS[provider.status]?.map(([type, label, style]) => (
            <button key={type} type="button" className={s[style]} onClick={() => onAction(type, provider)}>{label}</button>
          ))}
        </>
      }
    >
      <div className={c.profile}>
        <ProviderAvatar provider={provider} />
        <div>
          <h3>{provider.name}</h3>
          <p>{provider.id}</p>
        </div>
        <ProviderStatus status={provider.status} />
      </div>
      <dl className={`${s.details} ${c.profileFields}`}>
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {history.length > 0 && (
        <>
          <h4 className={s.subheading}>Status history</h4>
          <ol className={c.history}>
            {history.toReversed().map((entry) => (
              <li key={entry.at}>
                <strong>{statusLabel(entry.from)} → {statusLabel(entry.to)}</strong>
                <time dateTime={entry.at}>{formatIndiaDateTime(entry.at)}{entry.by && ` · ${entry.by}`}</time>
                {entry.reason && <p>{entry.reason}</p>}
                {entry.notes && <p>Notes: {entry.notes}</p>}
              </li>
            ))}
          </ol>
        </>
      )}
    </Dialog>
  );
}

const CONFIRMATIONS = {
  approve: {
    title: "Approve Provider",
    icon: "shield",
    text: "will be approved and leave the verification queue.",
    button: "Approve",
    save: (api, { id, status }) => api.setProviderStatus(id, "Verified", { from: status }),
    done: "is now approved.",
  },
  reject: {
    title: "Reject Provider",
    icon: "xCircle",
    text: "will be rejected. You can still approve them later.",
    button: "Reject",
    danger: true,
    reason: true,
    save: (api, { id, status }, reason) => api.setProviderStatus(id, "Rejected", { from: status, reason }),
    done: "was rejected.",
  },
  suspend: {
    title: "Suspend Provider",
    icon: "ban",
    text: "will be suspended until you reactivate them.",
    button: "Suspend",
    danger: true,
    reason: true,
    save: (api, { id, status }, reason) => api.setProviderStatus(id, "Suspended", { from: status, reason }),
    done: "was suspended.",
  },
  restore: {
    title: "Reactivate Provider",
    icon: "restore",
    text: "will be active and approved again.",
    button: "Reactivate",
    save: (api, { id, status }) => api.setProviderStatus(id, "Verified", { from: status }),
    done: "was reactivated.",
  },
  delete: {
    title: "Delete Provider",
    icon: "trash",
    text: "will be removed from every provider list. Bookings, complaints and activity history are kept.",
    button: "Delete",
    danger: true,
    save: (api, { id, status }) => api.deleteProvider(id, status),
    done: "was deleted.",
  },
};

/** Shared frame: runs `onConfirm` once and stays open with a message if it fails. */
export function ConfirmDialog({ title, icon, button, danger, disabled, onConfirm, onClose, children }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const running = useRef(false); // blocks a second click before the button is disabled

  const submit = async (event) => {
    event.preventDefault();
    if (running.current || disabled) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await onConfirm();
    } catch (failure) {
      setError(failure.message || "Something went wrong. Please try again.");
      setBusy(false);
      running.current = false;
    }
  };

  return (
    <Dialog title={title} icon={icon} onClose={onClose}>
      <form className={c.confirm} onSubmit={submit} noValidate>
        {children}
        {error && <p className={s.formError} role="alert">{error}</p>}
        <div className={s.formFooter}>
          <button type="button" className={s.secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={danger ? s.dangerButton : s.primaryButton} disabled={busy || disabled}>
            {busy ? "Saving..." : button}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/** Confirms one status change or deletion. `provider` is the record as it was when the dialog opened. */
export function ProviderActionDialog({ type, provider, onClose, onDone }) {
  const { data, run } = useDashboard();
  const [reason, setReason] = useState("");
  const { title, icon, text, button, danger, reason: needsReason, save, done } = CONFIRMATIONS[type];
  const active = type === "delete" ? activeBookings(provider, data.bookings).length : 0;

  const confirm = async () => {
    if (needsReason && !reason.trim()) throw new Error("Enter a reason first.");
    await run((api) => save(api, provider, reason), `${provider.name} ${done}`);
    onDone(type);
  };

  return (
    <ConfirmDialog title={title} icon={icon} button={button} danger={danger} disabled={active > 0} onConfirm={confirm} onClose={onClose}>
      {active > 0 ? (
        <p>
          <strong>{provider.name}</strong> has {active} active {active === 1 ? "booking" : "bookings"} and cannot be deleted
          yet. Complete or cancel {active === 1 ? "it" : "them"} first, or suspend the provider.
        </p>
      ) : (
        <p><strong>{provider.name}</strong> {text}</p>
      )}
      {needsReason && (
        <FormField
          as="textarea"
          label="Reason"
          name="reason"
          maxLength={300}
          value={reason}
          required
          onChange={(event) => setReason(event.target.value)}
        />
      )}
    </ConfirmDialog>
  );
}

/** Approves the pending providers of a selection. */
export function BulkApproveDialog({ providers, onClose, onDone }) {
  const { run, showToast } = useDashboard();
  // Fixed when the dialog opens, so the confirmed count is the count that is sent.
  const [{ pending, skipped }] = useState(() => {
    const eligible = providers.filter((item) => item.status === "Pending");
    return { pending: eligible, skipped: providers.length - eligible.length };
  });

  const confirm = async () => {
    const { approved, failed } = await run(
      (api) => api.approveProviders(pending.map((item) => item.id)),
      (result) => (result.approved > 0 ? `${result.approved} ${result.approved === 1 ? "provider" : "providers"} approved.` : ""),
    );
    if (failed.length > 0) showToast(`${failed.length} not approved: ${failed.map((item) => item.message).join(" ")}`, "error");
    if (approved === 0) throw new Error("None of the selected providers could be approved.");
    onDone("bulk");
  };

  return (
    <ConfirmDialog title="Approve Selected" icon="shield" button={`Approve ${pending.length}`} onConfirm={confirm} onClose={onClose}>
      <p>
        {pending.length} pending {pending.length === 1 ? "provider" : "providers"} will be approved:
      </p>
      <ul className={c.names}>
        {pending.map((item) => <li key={item.id}>{item.name}</li>)}
      </ul>
      {skipped > 0 && <p className={c.muted}>{skipped} selected {skipped === 1 ? "provider is" : "providers are"} not pending and will not change.</p>}
    </ConfirmDialog>
  );
}
