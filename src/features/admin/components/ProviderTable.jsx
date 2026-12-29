import { pageWindow } from "../utils/complaints";
import { formatIndiaDate, formatMobile, formatNumber } from "../utils/format";
import { PAGE_SIZE, providerServices, serviceLabel, statusLabel } from "../utils/providers";
import Icon from "./Icon";
import ProviderAvatar from "./ProviderAvatar";
import c from "../styles/AdminProviders.module.css";

const STATUS_ICONS = { Approved: "checkCircle", Pending: "clock", Suspended: "ban", Rejected: "xCircle" };

export function ProviderStatus({ status }) {
  const label = statusLabel(status);
  return (
    <span className={c.status} data-tone={label}>
      <Icon name={STATUS_ICONS[label] ?? "alert"} size={14} />
      {label}
    </span>
  );
}

export function ProviderRating({ provider }) {
  if (provider.rating == null) return <span className={c.muted}>No ratings</span>;
  return (
    <span className={c.rating}>
      <Icon name="star" size={15} />
      <span className={c.srOnly}>Rated </span>
      <strong>{provider.rating.toFixed(1)}</strong>
      <span className={c.muted}>
        ({formatNumber(provider.reviews)}
        <span className={c.srOnly}> reviews</span>)
      </span>
    </span>
  );
}

// Third button of a row, by stored status.
const ROW_ACTIONS = {
  Verified: { type: "delete", label: "Delete", icon: "trash" },
  Pending: { type: "approve", label: "Approve", icon: "check" },
  Rejected: { type: "approve", label: "Approve", icon: "check" },
  Suspended: { type: "restore", label: "Reactivate", icon: "restore" },
};

function Row({ provider, number, checked, onToggle, onView, onAction }) {
  const { id, name, email, mobile, status, joinedOn } = provider;
  const action = ROW_ACTIONS[status];
  return (
    <tr role="row" data-selected={checked || undefined}>
      <td role="cell" className={c.checkCell}>
        <label className={c.check}>
          <input type="checkbox" checked={checked} onChange={() => onToggle(id)} aria-label={`Select ${name}`} />
        </label>
      </td>
      <td role="cell" className={c.numberCell}>{formatNumber(number)}</td>
      <td role="cell" className={c.personCell}>
        <div className={c.person}>
          <button type="button" className={c.avatarButton} tabIndex={-1} aria-hidden="true" onClick={() => onView(id)}>
            <ProviderAvatar provider={provider} />
          </button>
          <div className={c.contact}>
            <button type="button" className={c.name} onClick={() => onView(id)}>{name}</button>
            <span><Icon name="phone" size={13} />{formatMobile(mobile)}</span>
            <span><Icon name="mail" size={13} />{email}</span>
          </div>
        </div>
      </td>
      <td role="cell" data-label="Services">
        <ul className={c.chips}>
          {providerServices(provider).map((service) => <li key={service}>{serviceLabel(service)}</li>)}
        </ul>
      </td>
      <td role="cell" data-label="Rating"><ProviderRating provider={provider} /></td>
      <td role="cell" data-label="Status"><ProviderStatus status={status} /></td>
      <td role="cell" data-label="Joined On">
        {joinedOn ? (
          <span className={c.date}><Icon name="calendar" size={15} />{formatIndiaDate(joinedOn)}</span>
        ) : (
          <span className={c.muted}>Not recorded</span>
        )}
      </td>
      <td role="cell" className={c.actionCell}>
        <div className={c.actions}>
          <button type="button" data-action="view" title="View details" aria-label={`View ${name}`} onClick={() => onView(id)}>
            <Icon name="eye" size={17} />
          </button>
          <button type="button" data-action="edit" title="Edit" aria-label={`Edit ${name}`} onClick={() => onAction("edit", provider)}>
            <Icon name="edit" size={16} />
          </button>
          {action && (
            <button
              type="button"
              data-action={action.type}
              title={action.label}
              aria-label={`${action.label} ${name}`}
              onClick={() => onAction(action.type, provider)}
            >
              <Icon name={action.icon} size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

const COLUMNS = ["#", "Provider Details", "Services", "Rating", "Status", "Joined On", "Actions"];

/** One page of providers with selection and pagination. */
export default function ProviderTable({ rows, page, pages, selected, onSelect, onPage, onView, onAction, onReset, ref }) {
  const start = (page - 1) * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);
  const allSelected = visible.length > 0 && selected.length === visible.length;

  const toggle = (id) => onSelect(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  const toggleAll = () => onSelect(allSelected ? [] : visible.map((provider) => provider.id));

  return (
    <section className={c.list} aria-label="Providers" ref={ref} tabIndex={-1}>
      {visible.length > 0 && (
        // Explicit roles keep the table readable for screen readers when it is laid out as cards.
        <table role="table" aria-label="Providers">
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col" className={c.checkCell}>
                <label className={c.check}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(input) => {
                      if (input) input.indeterminate = selected.length > 0 && !allSelected;
                    }}
                    onChange={toggleAll}
                  />
                  <span>Select all on this page</span>
                </label>
              </th>
              {COLUMNS.map((title) => <th key={title} role="columnheader" scope="col">{title}</th>)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {visible.map((provider, index) => (
              <Row
                key={provider.id}
                provider={provider}
                number={start + index + 1}
                checked={selected.includes(provider.id)}
                onToggle={toggle}
                onView={onView}
                onAction={onAction}
              />
            ))}
          </tbody>
        </table>
      )}

      {visible.length === 0 && (
        <div className={c.empty}>
          <Icon name="search" size={26} />
          <p>No providers match your search and filters.</p>
          <button type="button" onClick={onReset}>Reset filters</button>
        </div>
      )}

      <footer className={c.footer}>
        <p>
          <span role="status">
            {visible.length === 0
              ? "0 providers"
              : `Showing ${formatNumber(start + 1)} to ${formatNumber(start + visible.length)} of ${formatNumber(rows.length)} ${rows.length === 1 ? "provider" : "providers"}`}
          </span>
          <span className={c.demo} title="Sample records saved in this browser. Open tabs of the same browser stay in sync.">
            Demo data
          </span>
        </p>
        {visible.length > 0 && (
          <nav aria-label="Provider pages">
            <button type="button" className={c.previous} disabled={page === 1} aria-label="Previous page" onClick={() => onPage(page - 1)}>
              <Icon name="chevron" size={16} />
            </button>
            {pageWindow(page, pages).map((number, index) =>
              number === null ? (
                <span key={`gap-${index}`} aria-hidden="true">…</span>
              ) : (
                <button
                  key={number}
                  type="button"
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? "page" : undefined}
                  onClick={() => onPage(number)}
                >
                  {number}
                </button>
              ),
            )}
            <button type="button" className={c.next} disabled={page === pages} aria-label="Next page" onClick={() => onPage(page + 1)}>
              <Icon name="chevron" size={16} />
            </button>
          </nav>
        )}
      </footer>
    </section>
  );
}
