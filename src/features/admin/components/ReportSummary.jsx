import { useNavigate } from "react-router-dom";
import { PROVIDERS_ROUTE } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import { formatCurrency, formatNumber } from "../utils/format";
import { formatPeriod } from "../utils/reportMetrics";
import GrowthPill from "./GrowthPill";
import Icon from "./Icon";
import r from "../styles/AdminReports.module.css";

/** What each summary card opens. Also used by the header search. */
export function useSummaryActions(mode) {
  const { openPanel } = useDashboard();
  const navigate = useNavigate();
  const report = (view) => () => openPanel({ type: "report", view });
  return {
    // The example report has totals only, so there are no records to list.
    users: mode === "sample" ? report("users") : () => openPanel({ type: "records", entity: "customers" }),
    providers: mode === "sample" ? report("providers") : () => navigate(PROVIDERS_ROUTE),
    bookings: report("bookings"),
    revenue: report("revenue"),
  };
}

export const growthBasis = (mode) =>
  mode === "sample" ? "illustrative example growth" : "stored demo growth against the previous period";

export default function ReportSummary({ report }) {
  const actions = useSummaryActions(report.mode);
  const period = formatPeriod(report.from, report.to);
  const basis = growthBasis(report.mode);
  const cards = [
    { key: "users", title: "Total Users", icon: "users", note: "Customer accounts now" },
    { key: "providers", title: "Total Providers", icon: "user", note: "Listed providers now" },
    { key: "bookings", title: "Total Bookings", icon: "calendar", note: period },
    { key: "revenue", title: "Total Revenue", icon: "rupee", note: period, money: true },
  ];
  if (report.mode === "sample") {
    cards[0].note = "Snapshot count";
    cards[1].note = "Snapshot count";
  }

  return (
    <section className={r.summary} aria-label="Summary">
      {cards.map(({ key, title, icon, note, money }) => (
        <button key={key} type="button" className={r.kpi} onClick={actions[key]}>
          <span className={`${r.kpiIcon} ${money ? r.kpiOrange : ""}`}><Icon name={icon} size={24} /></span>
          <span className={r.kpiText}>
            <span className={r.kpiTitle}>{title}</span>
            <span className={r.kpiValue}>
              <strong>{money ? formatCurrency(report[key].value) : formatNumber(report[key].value)}</strong>
              <GrowthPill change={report[key].growth} basis={basis} />
            </span>
            <small>{note}</small>
          </span>
        </button>
      ))}
    </section>
  );
}
