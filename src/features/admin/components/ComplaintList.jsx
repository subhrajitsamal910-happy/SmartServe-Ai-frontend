import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } from "../data/complaintData";
import { PAGE_SIZE } from "../utils/complaints";
import { formatIndiaDate } from "../utils/format";
import CardHeader from "./CardHeader";
import ComplaintPagination from "./ComplaintPagination";
import ComplaintSearch from "./ComplaintSearch";
import { CategoryTag, PriorityTag, StatusTag } from "./ComplaintTags";
import CustomerAvatar from "./CustomerAvatar";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

const COLUMNS = ["#", "Customer", "Provider", "Category", "Issue", "Status", "Priority", "Date", "Actions"];

// Roles are written out because the small-screen card layout changes `display`,
// which would otherwise remove the table meaning for screen readers.
function ComplaintRow({ complaint, number, onView, onReply }) {
  const { id, customerName, providerName, providerId, unread } = complaint;
  return (
    <tr role="row" className={unread ? c.unread : undefined}>
      <td role="cell" className={c.number}>{number}</td>
      <td role="cell" className={c.customer}>
        <CustomerAvatar complaint={complaint} />
        <span>
          <strong>{customerName}</strong>
          <small>#{id}{unread && <em>New</em>}</small>
        </span>
      </td>
      <td role="cell" data-label="Provider">
        <span>
          <strong>{providerName}</strong>
          {providerId && <small>#{providerId}</small>}
        </span>
      </td>
      <td role="cell" data-label="Category"><CategoryTag category={complaint.category} /></td>
      <td role="cell" data-label="Issue">{complaint.issue}</td>
      <td role="cell" data-label="Status"><StatusTag status={complaint.status} /></td>
      <td role="cell" data-label="Priority"><PriorityTag priority={complaint.priority} /></td>
      <td role="cell" data-label="Date">{formatIndiaDate(complaint.createdAt)}</td>
      <td role="cell" className={c.rowActions}>
        <button type="button" title="View" aria-label={`View complaint ${id}`} onClick={() => onView(id)}>
          <Icon name="eye" size={17} /><span>View</span>
        </button>
        <button type="button" title="Reply" aria-label={`Reply to complaint ${id}`} onClick={() => onReply(id)}>
          <Icon name="reply" size={17} /><span>Reply</span>
        </button>
      </td>
    </tr>
  );
}

export default function ComplaintList({ matches, filters, page, pages, onChange, onClear, onView, onReply }) {
  const start = (page - 1) * PAGE_SIZE;
  const rows = matches.slice(start, start + PAGE_SIZE);
  const filtered = Boolean(filters.query || filters.status || filters.category);

  const filterSelect = (key, label, allLabel, options) => (
    <select
      className={s.select}
      aria-label={label}
      value={filters[key]}
      onChange={(event) => onChange({ [key]: event.target.value })}
    >
      <option value="">{allLabel}</option>
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  );

  return (
    <section className={`${s.card} ${c.listCard}`}>
      <CardHeader icon="list" title="Complaints List">
        <div className={c.toolbar}>
          {filtered && (
            <button type="button" className={s.linkButton} onClick={onClear}>Clear filters</button>
          )}
          {filterSelect("status", "Filter by status", "All Status", COMPLAINT_STATUSES)}
          {filterSelect("category", "Filter by category", "All Categories", COMPLAINT_CATEGORIES)}
          <ComplaintSearch label="Search this list" className={`${s.search} ${c.listSearch}`} />
        </div>
      </CardHeader>

      {rows.length === 0 ? (
        <div className={c.noResults}>
          <p role="status">No complaints match your search and filters.</p>
          <button type="button" className={s.secondaryButton} onClick={onClear}>Clear filters</button>
        </div>
      ) : (
        <>
          <table role="table" className={c.table} aria-label="Complaints">
            <thead role="rowgroup">
              <tr role="row">
                {COLUMNS.map((column) => <th key={column} role="columnheader" scope="col">{column}</th>)}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((complaint, index) => (
                <ComplaintRow
                  key={complaint.id}
                  complaint={complaint}
                  number={start + index + 1}
                  onView={onView}
                  onReply={onReply}
                />
              ))}
            </tbody>
          </table>
          <div className={c.listFooter}>
            <p role="status">
              Showing {start + 1} to {start + rows.length} of {matches.length} {matches.length === 1 ? "complaint" : "complaints"}
            </p>
            <ComplaintPagination page={page} pages={pages} onPage={(number) => onChange({ page: number > 1 ? String(number) : "" })} />
          </div>
        </>
      )}
    </section>
  );
}
