import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } from "../data/complaintData";
import { useDashboard } from "../hooks/useDashboard";
import { averageResolution, countBy, formatDays } from "../utils/complaints";
import { downloadCsv } from "../utils/csv";
import Dialog from "./Dialog";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminComplaints.module.css";

const HEADINGS = [
  "Complaint ID", "Customer", "Customer ID", "Provider", "Provider ID", "Category", "Issue",
  "Status", "Priority", "Created", "Resolved", "Replies", "Latest status note",
];

const toRow = (record) => [
  record.id, record.customerName, record.customerId, record.providerName, record.providerId, record.category, record.issue,
  record.status, record.priority, record.createdAt, record.resolvedAt ?? "", record.replies.length, record.history.at(-1)?.note ?? "",
];

function CountTable({ heading, counts }) {
  return (
    <table className={s.table}>
      <thead><tr><th scope="col">{heading}</th><th scope="col">Complaints</th></tr></thead>
      <tbody>
        {Object.entries(counts).map(([label, count]) => (
          <tr key={label}><th scope="row">{label}</th><td>{count}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

/** Report on every complaint that matches the list filters, across all pages. */
export default function ComplaintReportDialog({ matches, filters, onClose }) {
  const { showToast } = useDashboard();
  const active = [filters.status, filters.category, filters.query && `“${filters.query}”`].filter(Boolean);
  const empty = matches.length === 0;

  return (
    <Dialog
      title="Complaint Report"
      icon="chart"
      wide
      onClose={onClose}
      footer={
        <button
          type="button"
          className={s.primaryButton}
          disabled={empty}
          onClick={() => {
            downloadCsv([HEADINGS, ...matches.map(toRow)], "smart-serve-complaints.csv");
            showToast(`Report downloaded with ${matches.length} ${matches.length === 1 ? "complaint" : "complaints"}.`);
          }}
        >
          <Icon name="download" size={17} /> Download CSV
        </button>
      }
    >
      <p className={c.issueText}>
        {active.length > 0 ? `Filtered by ${active.join(", ")}.` : "All complaints."} Includes every page of the list.
      </p>
      {empty ? (
        <p className={s.empty}>Your current filters match no complaints, so there is nothing to report. Clear the filters and try again.</p>
      ) : (
        <>
          <dl className={`${s.kpis} ${c.reportKpis}`}>
            <div><dt>Complaints</dt><dd>{matches.length}</dd></div>
            <div><dt>Average resolution time</dt><dd>{formatDays(averageResolution(matches).average)}</dd></div>
          </dl>
          <div className={c.reportTables}>
            <CountTable heading="Status" counts={countBy(matches, "status", COMPLAINT_STATUSES)} />
            <CountTable heading="Category" counts={countBy(matches, "category", COMPLAINT_CATEGORIES)} />
          </div>
        </>
      )}
    </Dialog>
  );
}
