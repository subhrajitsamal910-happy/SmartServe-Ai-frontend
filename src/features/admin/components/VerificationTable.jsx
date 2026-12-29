import { useState } from "react";
import { formatIndiaDate, formatIndiaDateTime, formatMobile, formatNumber } from "../utils/format";
import { serviceSummary, statusLabel } from "../utils/providers";
import { applicationFiles, FILE_STATES, isAdminEntry, latestDecision, PAGE_SIZE, submittedFiles } from "../utils/verification";
import Icon from "./Icon";
import ProviderAvatar from "./ProviderAvatar";
import { DocumentThumb } from "./VerificationDocuments";
import p from "../styles/AdminProviders.module.css";
import v from "../styles/AdminProviderVerification.module.css";

const STATUS = {
  Pending: ["clock", "Pending Review"],
  Approved: ["checkCircle", "Approved"],
  Rejected: ["xCircle", "Rejected"],
  Suspended: ["ban", "Account suspended"],
};

export function ReviewStatus({ status }) {
  const key = statusLabel(status);
  const [icon, label] = STATUS[key] ?? ["alert", key];
  return (
    <span className={`${p.status} ${v.status}`} data-tone={key}>
      <Icon name={icon} size={16} />
      {label}
    </span>
  );
}

function Documents({ provider, onOpen }) {
  const [open, setOpen] = useState(false);
  if (isAdminEntry(provider)) return <span className={p.muted}>None. Added by an administrator.</span>;
  const files = applicationFiles(provider);
  const submitted = submittedFiles(provider);
  const listId = `documents-${provider.id}`;
  return (
    <div className={v.documents}>
      <div className={v.thumbs}>
        {submitted.map((file) => (
          <DocumentThumb key={file.type} file={file} name={provider.name} onOpen={() => onOpen(provider.id, file.type)} />
        ))}
      </div>
      <button
        type="button"
        className={v.viewAll}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`View all ${submitted.length} documents of ${provider.name}`}
        onClick={() => setOpen(!open)}
      >
        View All ({submitted.length}) <Icon name="chevron" size={14} />
      </button>
      <ul id={listId} className={v.fileList} hidden={!open}>
        {files.map((file) => (
          <li key={file.type}>
            {file.state === "missing" ? (
              <span>{file.label}</span>
            ) : (
              <button type="button" onClick={() => onOpen(provider.id, file.type)}>{file.label}</button>
            )}
            <small data-state={file.state}>{FILE_STATES[file.state].label}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({ provider, checked, onToggle, onOpen, onDecide }) {
  const { id, name, email, mobile, status, application } = provider;
  const pending = status === "Pending";
  const decision = latestDecision(provider);
  return (
    <tr role="row" data-selected={checked || undefined}>
      <td role="cell" className={p.checkCell}>
        <label className={p.check}>
          <input type="checkbox" checked={checked} onChange={() => onToggle(id)} aria-label={`Select ${name}`} />
        </label>
      </td>
      <td role="cell" className={p.personCell}>
        <div className={p.person}>
          <button type="button" className={p.avatarButton} tabIndex={-1} aria-hidden="true" onClick={() => onOpen(id)}>
            <ProviderAvatar provider={provider} />
          </button>
          <div className={p.contact}>
            <button type="button" className={p.name} onClick={() => onOpen(id)}>{name}</button>
            <span>{email}</span>
            <span><Icon name="phone" size={13} />{formatMobile(mobile)}</span>
          </div>
        </div>
      </td>
      <td role="cell" data-label="Services"><span className={v.services}>{serviceSummary(provider)}</span></td>
      <td role="cell" data-label="Documents"><Documents provider={provider} onOpen={onOpen} /></td>
      <td role="cell" data-label="Status">
        <ReviewStatus status={status} />
        {!pending && decision && (
          <span className={v.decided}>
            {decision.by && `by ${decision.by}, `}{formatIndiaDate(decision.at)}
            {status === "Rejected" && decision.reason && <em>{decision.reason}</em>}
          </span>
        )}
      </td>
      <td role="cell" data-label="Applied On">
        {application?.submittedAt ? (
          <span className={v.applied}>
            <Icon name="calendar" size={16} />
            <time dateTime={application.submittedAt}>
              {formatIndiaDateTime(application.submittedAt).split(" • ").map((part) => <span key={part}>{part}</span>)}
            </time>
          </span>
        ) : (
          <span className={p.muted}>Not recorded</span>
        )}
      </td>
      <td role="cell" className={v.actionCell}>
        <div className={v.actions}>
          <button type="button" data-action="view" aria-label={`View documents of ${name}`} onClick={() => onOpen(id)}>
            <Icon name="eye" size={16} /> View Docs
          </button>
          {pending && (
            <>
              <button type="button" data-action="approve" aria-label={`Approve ${name}`} onClick={() => onDecide("approve", provider)}>
                <Icon name="check" size={16} /> Approve
              </button>
              <button type="button" data-action="reject" aria-label={`Reject ${name}`} onClick={() => onDecide("reject", provider)}>
                <Icon name="close" size={16} /> Reject
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

const COLUMNS = ["Provider", "Services", "Documents", "Status", "Applied On", "Actions"];
const EMPTY = {
  Pending: "No applications are waiting for review.",
  Approved: "No providers have been approved yet.",
  Rejected: "No applications have been rejected.",
};

export default function VerificationTable({ rows, queue, queueTotal, page, pages, selected, onSelect, onPage, onOpen, onDecide, onReset, ref }) {
  const start = (page - 1) * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);
  const allSelected = visible.length > 0 && selected.length === visible.length;
  const toggle = (id) => onSelect(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <section className={`${p.list} ${v.list}`} aria-label="Applications" ref={ref} tabIndex={-1}>
      {visible.length > 0 ? (
        // Explicit roles keep the table readable for screen readers when it is laid out as cards.
        <table role="table" aria-label="Applications">
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col" className={p.checkCell}>
                <label className={p.check}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(input) => {
                      if (input) input.indeterminate = selected.length > 0 && !allSelected;
                    }}
                    onChange={() => onSelect(allSelected ? [] : visible.map((provider) => provider.id))}
                  />
                  <span>Select all on this page</span>
                </label>
              </th>
              {COLUMNS.map((title) => <th key={title} role="columnheader" scope="col">{title}</th>)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {visible.map((provider) => (
              <Row
                key={provider.id}
                provider={provider}
                checked={selected.includes(provider.id)}
                onToggle={toggle}
                onOpen={onOpen}
                onDecide={onDecide}
              />
            ))}
          </tbody>
        </table>
      ) : (
        <div className={p.empty}>
          <Icon name={queueTotal === 0 ? "checkCircle" : "search"} size={26} />
          <p>{queueTotal === 0 ? EMPTY[queue] : "No applications match your search and filters."}</p>
          {queueTotal > 0 && <button type="button" onClick={onReset}>Reset filters</button>}
        </div>
      )}
      <footer className={`${p.footer} ${v.footer}`}>
        <p>
          <span role="status">
            {visible.length === 0
              ? "0 applications"
              : `Showing ${formatNumber(start + 1)} to ${formatNumber(start + visible.length)} of ${formatNumber(rows.length)} ${rows.length === 1 ? "application" : "applications"}`}
          </span>
          <span className={p.demo} title="Sample records saved in this browser. Open tabs of the same browser stay in sync.">Demo data</span>
        </p>
        {pages > 1 && (
          <nav aria-label="Application pages">
            <button type="button" className={p.previous} disabled={page === 1} aria-label="Previous page" onClick={() => onPage(page - 1)}>
              <Icon name="chevron" size={16} />
            </button>
            <span>Page {formatNumber(page)} of {formatNumber(pages)}</span>
            <button type="button" className={p.next} disabled={page === pages} aria-label="Next page" onClick={() => onPage(page + 1)}>
              <Icon name="chevron" size={16} />
            </button>
          </nav>
        )}
      </footer>
    </section>
  );
}
