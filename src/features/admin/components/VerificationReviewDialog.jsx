import { useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { formatIndiaDateTime, formatMobile } from "../utils/format";
import { serviceSummary, statusLabel } from "../utils/providers";
import { applicationFiles, blockingFiles, FILE_STATES, isAdminEntry, latestDecision } from "../utils/verification";
import Dialog from "./Dialog";
import FormField from "./FormField";
import Icon from "./Icon";
import ProviderAvatar from "./ProviderAvatar";
import { ConfirmDialog } from "./ProviderDialogs";
import { DocumentPreview } from "./VerificationDocuments";
import { ReviewStatus } from "./VerificationTable";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProviders.module.css";
import v from "../styles/AdminProviderVerification.module.css";

function Decision({ provider }) {
  const decision = latestDecision(provider);
  if (provider.status === "Pending") return null;
  return (
    <section className={v.decision}>
      <h3>Decision</h3>
      {provider.status === "Suspended" && <p>This account is suspended. That does not change the application.</p>}
      {decision ? (
        <>
          <p><strong>{statusLabel(decision.to)}</strong>{decision.by && ` by ${decision.by}`}, {formatIndiaDateTime(decision.at)}</p>
          {decision.reason && <p>Reason: {decision.reason}</p>}
          {decision.notes && <p>Notes: {decision.notes}</p>}
        </>
      ) : (
        <p>The reviewer and time were not recorded for this application.</p>
      )}
    </section>
  );
}

/**
 * Application details with a file viewer. `position` is set while several
 * selected applications are reviewed one after another.
 */
export function VerificationReviewDialog({ id, fileType, position, onFile, onDecide, onNext, onClose }) {
  const { data } = useDashboard();
  const provider = data.providers.find((item) => item.id === id);

  if (!provider) {
    return (
      <Dialog title="Review Application" icon="shield" onClose={onClose}>
        <p className={s.empty}>The application of “{id}” is no longer available. The provider may have been deleted.</p>
        {position && <div className={s.formFooter}><button type="button" className={s.primaryButton} onClick={onNext}>Continue</button></div>}
      </Dialog>
    );
  }

  const files = applicationFiles(provider);
  const adminEntry = isAdminEntry(provider);
  const index = Math.max(0, files.findIndex((file) => file.type === fileType));
  const file = files[index];
  const { application, status } = provider;
  const fields = [
    ["Services", serviceSummary(provider)],
    ["Email", provider.email],
    ["Mobile", formatMobile(provider.mobile)],
    ["Applied", application?.submittedAt ? formatIndiaDateTime(application.submittedAt) : "Not recorded"],
    ["Application", application?.id ?? "Not recorded"],
  ];

  return (
    <Dialog
      title="Review Application"
      icon="shield"
      sheetClass={v.reviewSheet}
      onClose={onClose}
      footer={
        <>
          {position && (
            <span className={v.position}>
              Applicant {position.number} of {position.total}
              <button type="button" className={s.linkButton} onClick={onNext}>{position.number < position.total ? "Skip to next" : "Finish"}</button>
            </span>
          )}
          {status === "Pending" && (
            <button type="button" className={s.dangerButton} onClick={() => onDecide("reject", provider)}>Reject</button>
          )}
          {(status === "Pending" || status === "Rejected") && (
            <button type="button" className={s.primaryButton} onClick={() => onDecide("approve", provider)}>
              {status === "Rejected" ? "Reconsider and approve" : "Approve"}
            </button>
          )}
          {(status === "Verified" || status === "Suspended") && (
            <button type="button" className={s.secondaryButton} onClick={onClose}>Close</button>
          )}
        </>
      }
    >
      <div className={v.review}>
        <div>
          <div className={p.profile}>
            <ProviderAvatar provider={provider} />
            <div>
              <h3>{provider.name}</h3>
              <p>{provider.id}</p>
            </div>
            <ReviewStatus status={status} />
          </div>
          <dl className={`${s.details} ${v.fields}`}>
            {fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            <div>
              <dt>Profile photo</dt>
              <dd>{provider.portrait || provider.photoUrl ? "Submitted, shown above" : "Not submitted"}</dd>
            </div>
          </dl>
          <Decision provider={provider} />
          {!adminEntry && (
            <>
              <h3 className={s.subheading}>Documents</h3>
              <ul className={v.fileTabs}>
                {files.map((item) => (
                  <li key={item.type}>
                    <button type="button" aria-current={item === file ? "true" : undefined} onClick={() => onFile(item.type)}>
                      <Icon name="document" size={17} />
                      <span>{item.label}</span>
                      <small data-state={item.state}>{FILE_STATES[item.state].label}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        {adminEntry ? (
          <p className={s.empty}>This provider was added by an administrator. No documents were submitted.</p>
        ) : (
          <div className={v.viewer}>
            <DocumentPreview key={`${application.id}-${file.type}`} provider={provider} file={file} />
            <div className={v.viewerNav}>
              <button type="button" className={s.secondaryButton} disabled={index === 0} onClick={() => onFile(files[index - 1].type)}>
                <Icon name="arrowLeft" size={16} /> Previous
              </button>
              <span role="status">{file.label}, {index + 1} of {files.length}</span>
              <button type="button" className={s.secondaryButton} disabled={index === files.length - 1} onClick={() => onFile(files[index + 1].type)}>
                Next <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}

/** Confirms one approval or rejection. `provider` is the record the reviewer decided on. */
export function VerificationDecisionDialog({ type, provider, onOpenFile, onClose, onDone }) {
  const { data, run, refresh } = useDashboard();
  const [checked, setChecked] = useState(false);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const approving = type === "approve";
  const latest = data.providers.find((item) => item.id === provider.id);
  const decision = latest && latestDecision(latest);
  const changed = !latest || latest.status !== provider.status || latest.version !== provider.version;
  const blocking = approving ? blockingFiles(provider) : [];
  const adminEntry = isAdminEntry(provider);

  const confirm = async () => {
    if (!approving && !reason.trim()) throw new Error("Enter a reason first.");
    const options = {
      from: provider.status,
      version: provider.version ?? 0,
      applicationId: provider.application?.id,
      reason,
      notes,
    };
    try {
      await run(
        (api) => api.setProviderStatus(provider.id, approving ? "Verified" : "Rejected", options),
        `${provider.name} was ${approving ? "approved" : "rejected"}.`,
      );
    } catch (error) {
      await refresh(); // shows the latest state behind the message
      throw error;
    }
    onDone(provider.id);
  };

  let notice = "";
  if (!latest) notice = "This provider was deleted in another tab.";
  else if (latest.status !== provider.status) {
    notice = `This application is now ${statusLabel(latest.status).toLowerCase()}${decision?.by ? ` (${decision.by})` : ""}. It was changed in another tab, so your decision was not saved.`;
  } else if (changed) notice = "The provider's details changed in another tab. Close this and review the latest version.";

  return (
    <ConfirmDialog
      title={approving ? "Approve Application" : "Reject Application"}
      icon={approving ? "shield" : "xCircle"}
      button={approving ? "Approve" : "Reject"}
      danger={!approving}
      disabled={changed || blocking.length > 0 || (approving && !checked)}
      onConfirm={confirm}
      onClose={onClose}
    >
      {notice && <div className={p.notice} role="alert"><span>{notice}</span></div>}
      <p>
        <strong>{provider.name}</strong> ({provider.application?.id ?? provider.id}) will be {approving ? "approved as a verified provider" : "rejected"}.
      </p>
      {approving && !adminEntry && (
        <ul className={v.fileList}>
          {applicationFiles(provider).map((file) => (
            <li key={file.type}>
              <button type="button" aria-label={`Open ${file.label}`} onClick={() => onOpenFile(provider.id, file.type)}>{file.label}</button>
              <small data-state={file.state}>{FILE_STATES[file.state].label}</small>
            </li>
          ))}
        </ul>
      )}
      {approving && blocking.length > 0 && (
        <p className={s.formError} role="alert">
          Approval is not possible until every required file can be checked. You can reject the application and ask for the
          files again.
        </p>
      )}
      {approving && blocking.length === 0 && (
        <label className={v.confirmCheck}>
          <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
          {adminEntry ? "No documents were submitted. I have checked this provider another way." : "I have checked all required documents."}
        </label>
      )}
      {!approving && (
        <>
          <FormField as="textarea" label="Reason" name="reason" required maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} />
          <FormField as="textarea" label="Notes (optional)" name="notes" maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} />
          <p className={p.muted}>Saved with the application for other reviewers. No message is sent to the provider.</p>
        </>
      )}
    </ConfirmDialog>
  );
}
