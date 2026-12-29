import { useState } from "react";
import { EVENT_TYPES } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import useReports from "../hooks/useReports";
import { downloadCsv } from "../utils/csv";
import { matches } from "../utils/entities";
import { formatCurrency, formatIndiaDateTime, formatNumber } from "../utils/format";
import { bucketDays, collectedPayments, formatPeriod, formatShare } from "../utils/reportMetrics";
import Dialog from "./Dialog";
import GrowthPill from "./GrowthPill";
import Icon from "./Icon";
import { ActivityHistory } from "./ListPanels";
import ListControls from "./ListControls";
import { useOpenActivity } from "./ReportActivities";
import ReportServiceRows from "./ReportServiceRows";
import { growthBasis } from "./ReportSummary";
import StatusPill from "./StatusPill";
import s from "../styles/AdminDashboard.module.css";
import r from "../styles/AdminReports.module.css";

const SOURCE = {
  shared: "Admin demo data stored in this browser.",
  sample: "Sample report: a fixed example, separate from the admin data.",
};

function Kpis({ items }) {
  return (
    <dl className={s.kpis}>
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

/** One row per period. A period opens its own breakdown. */
function PeriodTable({ rows, heading, onSelect, columns }) {
  return (
    <table className={s.table}>
      <thead>
        <tr><th scope="col">{heading}</th>{columns.map(([label]) => <th key={label} scope="col">{label}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <th scope="row">
              <button type="button" className={r.textButton} onClick={() => onSelect(row)}>{row.title}</button>
              {row.partial && <small className={r.partial}> partial</small>}
            </th>
            {columns.map(([label, render]) => <td key={label}>{render(row)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const BOOKINGS_COLUMN = ["Bookings", (row) => formatNumber(row.bookings)];
const REVENUE_COLUMN = ["Revenue", (row) => formatCurrency(row.revenue)];

function OverviewView({ overview, range }) {
  const { pushPanel } = useDashboard();
  if (!overview.buckets) return <p className={s.empty}>Daily figures are not available for {range.label}.</p>;
  return (
    <>
      <p className={r.lead}>{formatPeriod(overview.from, overview.to)}{overview.monthly && " · from monthly totals"}</p>
      <Kpis items={[["Bookings", formatNumber(overview.bookings)], ["Revenue", formatCurrency(overview.revenue)]]} />
      <PeriodTable rows={overview.buckets} heading="Period" columns={[BOOKINGS_COLUMN, REVENUE_COLUMN]} onSelect={(row) => pushPanel({ type: "report", view: "bucket", id: row.key })} />
    </>
  );
}

/** Totals, services and available booking records of one bar or month. */
function PeriodView({ report, period }) {
  const { data, pushPanel } = useDashboard();
  if (!period) return <p className={s.empty}>This period is not part of the report any more.</p>;
  const services = report.services.filter((service) => period.byService[service.name] > 0);
  const records =
    report.mode === "shared" ? data.bookings.filter((item) => item.date >= period.from && item.date <= period.to) : [];
  return (
    <>
      <p className={r.lead}>
        {formatPeriod(period.from, period.to)}{period.partial && " · partial period"}
        {period.missingDays > 0 && ` · ${period.missingDays} days have no data`}
      </p>
      <Kpis
        items={[
          ["Bookings", formatNumber(period.bookings)],
          ["Revenue", formatCurrency(period.revenue)],
          ["Revenue per booking", period.bookings ? formatCurrency(Math.round(period.revenue / period.bookings)) : "—"],
        ]}
      />
      {services.length > 0 && (
        <>
          <h3 className={s.subheading}>Bookings by service</h3>
          <table className={s.table}>
            <thead><tr><th scope="col">Service</th><th scope="col">Bookings</th><th scope="col">Share</th></tr></thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}>
                  <th scope="row">
                    <button type="button" className={r.textButton} onClick={() => pushPanel({ type: "report", view: "service", id: service.id })}>{service.name}</button>
                  </th>
                  <td>{formatNumber(period.byService[service.name])}</td>
                  <td>{formatShare((100 * period.byService[service.name]) / period.bookings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {report.mode === "shared" && (
        <>
          <h3 className={s.subheading}>Booking records</h3>
          <p className={r.note}>
            The demo stores {formatNumber(records.length)} individual {records.length === 1 ? "record" : "records"} for this period. The total comes from the monthly figures.
          </p>
          <ul className={s.recordList}>
            {records.map((booking) => (
              <li key={booking.id}>
                <button type="button" onClick={() => pushPanel({ type: "record", entity: "bookings", id: booking.id })}>
                  <span className={s.eventText}>
                    <strong>#{booking.id}</strong>
                    <span>{booking.service} · {booking.customer}</span>
                  </span>
                  <StatusPill status={booking.status} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

const SORTS = {
  most: { label: "Most bookings", compare: (a, b) => a.rank - b.rank },
  fewest: { label: "Fewest bookings", compare: (a, b) => b.rank - a.rank },
  name: { label: "Name A–Z", compare: (a, b) => a.name.localeCompare(b.name) },
};

function ServicesView({ report }) {
  const { pushPanel } = useDashboard();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("most");
  const rows = report.services
    .filter((service) => matches({ name: service.name, category: service.category }, query))
    .sort(SORTS[sort].compare);
  return (
    <>
      <p className={r.lead}>{formatPeriod(report.from, report.to)} · {formatNumber(report.services.length)} services</p>
      <ListControls
        query={query}
        onQuery={setQuery}
        label="Search services"
        select={{ label: "Sort services", value: sort, onChange: setSort, options: Object.entries(SORTS).map(([value, { label }]) => ({ value, label })) }}
      />
      <ReportServiceRows services={rows} max={report.services[0]?.bookings} showShare onSelect={(service) => pushPanel({ type: "report", view: "service", id: service.id })} />
    </>
  );
}

function ServiceView({ report, id }) {
  const { pushPanel } = useDashboard();
  const service = report.services.find((item) => item.id === id);
  if (!service) return <p className={s.empty}>This service is no longer available.</p>;
  const months = report.daily && bucketDays(report.daily, report.from, report.to, "month");
  return (
    <>
      <div className={s.recordTitle}>
        <div>
          <h3>{service.name}</h3>
          <p>{formatPeriod(report.from, report.to)}</p>
        </div>
        <GrowthPill change={service.growth} basis="illustrative example growth" />
      </div>
      <Kpis items={[["Bookings", formatNumber(service.bookings)], ["Share of bookings", formatShare(service.share)], ["Rank", `${service.rank} of ${report.services.length}`]]} />
      {months ? (
        <PeriodTable
          rows={months}
          heading="Month"
          columns={[["Bookings", (row) => formatNumber(row.byService[service.name] ?? 0)], ["Share", (row) => (row.bookings ? formatShare((100 * (row.byService[service.name] ?? 0)) / row.bookings) : "—")]]}
          onSelect={(row) => pushPanel({ type: "report", view: "month", id: row.key })}
        />
      ) : (
        <>
          <p className={r.note}>The admin demo stores one total per service, so there is no monthly split.</p>
          <button type="button" className={s.secondaryButton} onClick={() => pushPanel({ type: "record", entity: "services", id })}>Open service record</button>
        </>
      )}
    </>
  );
}

function BookingsView({ report }) {
  const { pushPanel } = useDashboard();
  const months = report.daily ? report.months : report.months.map((month) => ({ ...month, title: formatPeriod(month.from, month.to), partial: month.key === report.asOf.slice(0, 7) }));
  return (
    <>
      <p className={r.lead}>{formatPeriod(report.from, report.to)}</p>
      <Kpis items={[["Total bookings", formatNumber(report.bookings.value)], ["Months covered", formatNumber(months.length)]]} />
      <p className={r.note}>{report.mode === "shared" ? "Cancelled bookings are not counted." : "Sum of the daily counts in the example file."}</p>
      <PeriodTable rows={months} heading="Month" columns={[BOOKINGS_COLUMN, REVENUE_COLUMN]} onSelect={(row) => pushPanel({ type: "report", view: "month", id: row.key })} />
      {report.mode === "shared" && (
        <div className={r.panelActions}>
          <button type="button" className={s.secondaryButton} onClick={() => pushPanel({ type: "records", entity: "bookings" })}>Booking records</button>
          <button type="button" className={s.secondaryButton} onClick={() => pushPanel({ type: "reports" })}>Custom range and export</button>
        </div>
      )}
    </>
  );
}

function RevenueView({ report, revenue }) {
  const { data, pushPanel } = useDashboard();
  const { months } = revenue;
  const collected = report.mode === "shared" && collectedPayments(data.payments);
  return (
    <>
      <p className={r.lead}>
        {report.mode === "shared"
          ? "Revenue is the dashboard’s monthly revenue figure."
          : "Revenue is the sum of the daily example amounts, in whole rupees."}
      </p>
      <Kpis
        items={[
          [`These ${months.length} months`, formatCurrency(revenue.total)],
          ["Full report period", formatCurrency(report.revenue.value)],
          ["Best month", revenue.peak ? `${revenue.peak.label.slice(0, 3)} · ${formatCurrency(revenue.peak.revenue)}` : "—"],
        ]}
      />
      <p className={r.note}>
        The {months.length} months shown cover {months.length > 0 && formatPeriod(revenue.from, revenue.to)}. The full period is {formatPeriod(report.from, report.to)}.
      </p>
      <PeriodTable
        rows={months}
        heading="Month"
        columns={[REVENUE_COLUMN, ["Against month before", (row) => (row.change === null ? "—" : <GrowthPill change={row.change} basis="against the month before" />)]]}
        onSelect={(row) => pushPanel({ type: "report", view: "month", id: row.key })}
      />
      <p className={r.note}>Partial months are not compared, because the periods differ in length.</p>
      {collected && (
        <>
          <h3 className={s.subheading}>Payment records</h3>
          <p className={r.note}>
            Payment Management lists {formatNumber(collected.count)} successful payments worth {formatCurrency(collected.amount)}. {formatNumber(collected.excluded)} pending or failed payments are left out. This is a separate list and is not added to the revenue above.
          </p>
          <button type="button" className={s.secondaryButton} onClick={() => pushPanel({ type: "reports" })}>Custom range and export</button>
        </>
      )}
    </>
  );
}

function ActivityView({ report, id }) {
  const item = report.activities.find((entry) => entry.id === id);
  if (!item) return <p className={s.empty}>This event is no longer available.</p>;
  return (
    <>
      <div className={s.recordTitle}><div><h3>{item.title}</h3><p>{item.description}</p></div></div>
      <dl className={s.details}>
        <div><dt>Type</dt><dd>{EVENT_TYPES[item.type]?.label ?? item.type}</dd></div>
        <div><dt>Time</dt><dd>{formatIndiaDateTime(item.time)} IST</dd></div>
      </dl>
      <p className={r.note}>This is an example event, so it has no record to open.</p>
    </>
  );
}

function SnapshotView({ report, view }) {
  const [label, text] = view === "users" ? ["Total users", "Customer accounts. Providers are counted separately."] : ["Total providers", "Registered service providers."];
  return (
    <>
      <Kpis items={[[label, formatNumber(report[view].value)], ["Snapshot date", formatPeriod(report.asOf, report.asOf)]]} />
      <p className={r.note}>{text} The example file only holds this total, so there are no individual records.</p>
      <GrowthPill change={report[view].growth} basis={growthBasis(report.mode)} />
    </>
  );
}

const VIEWS = {
  users: { title: "Total Users", icon: "users" },
  providers: { title: "Total Providers", icon: "user" },
  bookings: { title: "Total Bookings", icon: "calendar" },
  overview: { title: "Bookings Overview", icon: "chart" },
  bucket: { title: "Period Breakdown", icon: "calendar" },
  month: { title: "Month Breakdown", icon: "calendar" },
  services: { title: "Service Ranking", icon: "trophy", drawer: true },
  service: { title: "Service Breakdown", icon: "wrench" },
  revenue: { title: "Revenue Report", icon: "rupee" },
  activities: { title: "Activity History", icon: "clock", drawer: true },
  activity: { title: "Event Details", icon: "info" },
};

/** Every drill-down of the Reports page, opened as { type: "report", view, id }. */
export default function ReportDetails({ view, id }) {
  const { showToast } = useDashboard();
  const { report, overview, revenue, range, now } = useReports();
  const openActivity = useOpenActivity();
  const { title, icon, drawer } = VIEWS[view];

  const exportRevenue = () => {
    downloadCsv(
      [["Period", "Partial", "Bookings", "Revenue (INR)"], ...revenue.months.map((month) => [month.title, month.partial ? "Yes" : "No", month.bookings, month.revenue])],
      `smart-serve-revenue-${report.mode === "sample" ? "sample-" : ""}${revenue.from}-to-${revenue.to}.csv`,
    );
    showToast("Report downloaded.");
  };

  const monthById = () => {
    const month = report.months.find((item) => item.key === id);
    return month && { ...month, partial: month.partial ?? month.key === report.asOf.slice(0, 7) };
  };

  return (
    <Dialog
      title={title}
      icon={icon}
      variant={drawer ? "drawer" : "modal"}
      wide
      footer={
        view === "revenue" && report && (
          <button type="button" className={s.primaryButton} disabled={revenue.months.length === 0} onClick={exportRevenue}>
            <Icon name="download" size={17} /> Download CSV
          </button>
        )
      }
    >
      {!report ? (
        <p className={s.empty} role="status">Loading report…</p>
      ) : (
        <div className={r.panel}>
          {(view === "users" || view === "providers") && <SnapshotView report={report} view={view} />}
          {view === "bookings" && <BookingsView report={report} />}
          {view === "overview" && <OverviewView overview={overview} range={range} />}
          {view === "bucket" && <PeriodView report={report} period={overview.buckets?.find((bucket) => bucket.key === id)} />}
          {view === "month" && <PeriodView report={report} period={monthById()} />}
          {view === "services" && <ServicesView report={report} />}
          {view === "service" && <ServiceView report={report} id={id} />}
          {view === "revenue" && <RevenueView report={report} revenue={revenue} />}
          {view === "activities" && <ActivityHistory items={report.activities} now={report.now ? now : undefined} onSelect={openActivity} />}
          {view === "activity" && <ActivityView report={report} id={id} />}
          <p className={r.source}>{SOURCE[report.mode]}</p>
        </div>
      )}
    </Dialog>
  );
}
