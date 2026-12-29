import { useEffect } from "react";
import BookingsOverview from "../components/BookingsOverview";
import Icon from "../components/Icon";
import ReportActivities from "../components/ReportActivities";
import ReportBanner from "../components/ReportBanner";
import ReportSummary from "../components/ReportSummary";
import ReportTopServices from "../components/ReportTopServices";
import RevenueAnalytics from "../components/RevenueAnalytics";
import ServiceDistribution from "../components/ServiceDistribution";
import { useDashboard } from "../hooks/useDashboard";
import useReports from "../hooks/useReports";
import { formatPeriod } from "../utils/reportMetrics";
import s from "../styles/AdminDashboard.module.css";
import r from "../styles/AdminReports.module.css";

export default function AdminReports() {
  const { loadError, refresh } = useDashboard();
  const { report, overview, revenue, mode, now, error, retry, setRange, setSource } = useReports();
  const sample = mode === "sample";

  // Other tabs already update this one through the storage event. This also catches
  // changes that were missed while the page was hidden.
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && refresh();
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return (
    <div className={r.page}>
      <ReportBanner />
      <div className={r.sourceRow}>
        <p>
          <b>{sample ? "Sample report" : "Admin demo data"}</b>
          {report && (sample ? ` · snapshot of ${formatPeriod(report.asOf, report.asOf)}, not live` : ` · up to ${formatPeriod(report.asOf, report.asOf)}`)}
        </p>
        <button type="button" className={r.textButton} onClick={() => setSource(sample ? "shared" : "sample")}>
          {sample ? "Back to admin data" : "Open sample report"}
        </button>
      </div>
      {loadError && !sample && (
        <div className={r.alert} role="alert">
          <Icon name="alert" size={18} /> The latest data could not be loaded. These figures may be out of date.
          <button type="button" className={r.textButton} onClick={refresh}>Retry</button>
        </div>
      )}
      {report ? (
        <>
          <ReportSummary report={report} />
          <div className={r.middle}>
            <BookingsOverview overview={overview} setRange={setRange} onOpenSample={() => setSource("sample")} />
            <ServiceDistribution report={report} />
          </div>
          <div className={r.bottom}>
            <ReportTopServices report={report} />
            <RevenueAnalytics revenue={revenue} />
            <ReportActivities report={report} now={now} />
          </div>
        </>
      ) : error ? (
        <div className={`${s.card} ${r.unavailable}`} role="alert">
          <strong>The sample report could not be loaded</strong>
          <button type="button" className={s.primaryButton} onClick={retry}>Try again</button>
        </div>
      ) : (
        <div className={r.skeleton} role="status" aria-label="Loading report"><span /><span /><span /></div>
      )}
    </div>
  );
}
