import { useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { formatCurrency, formatMonthYear, formatNumber } from "../utils/format";
import { downloadCsv } from "../utils/csv";
import Dialog from "./Dialog";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

export default function ReportsModal() {
  const { data, showToast } = useDashboard();
  const months = data.overview.map((row) => row.month);
  const [from, setFrom] = useState(months.at(-6) ?? months[0]);
  const [to, setTo] = useState(months.at(-1));
  const invalid = from > to;
  const rows = invalid ? [] : data.overview.filter((row) => row.month >= from && row.month <= to);
  const bookings = rows.reduce((total, row) => total + row.bookings, 0);
  const revenue = rows.reduce((total, row) => total + row.revenue, 0);

  const monthSelect = (label, value, onChange) => (
    <label className={s.rangeField}>
      {label}
      <select className={s.control} value={value} aria-invalid={invalid} onChange={(event) => onChange(event.target.value)}>
        {months.map((month) => (
          <option key={month} value={month}>{formatMonthYear(month)}</option>
        ))}
      </select>
    </label>
  );

  return (
    <Dialog
      title="Custom Range Report"
      icon="chart"
      wide
      footer={
        <button
          type="button"
          className={s.primaryButton}
          disabled={invalid}
          onClick={() => {
            downloadCsv(
              [["Month", "Bookings", "Revenue (INR)"], ...rows.map((row) => [row.month, row.bookings, row.revenue])],
              `smart-serve-report-${from}-to-${to}.csv`,
            );
            showToast("Report downloaded.");
          }}
        >
          <Icon name="download" size={17} /> Download CSV
        </button>
      }
    >
      <div className={s.rangeRow}>
        {monthSelect("From", from, setFrom)}
        {monthSelect("To", to, setTo)}
      </div>
      {invalid ? (
        <p className={s.formError} role="alert">The “From” month must be before the “To” month.</p>
      ) : (
        <>
          <dl className={s.kpis}>
            <div><dt>Bookings</dt><dd>{formatNumber(bookings)}</dd></div>
            <div><dt>Revenue</dt><dd>{formatCurrency(revenue)}</dd></div>
            <div><dt>Average monthly bookings</dt><dd>{formatNumber(Math.round(bookings / rows.length))}</dd></div>
          </dl>
          <table className={s.table}>
            <thead>
              <tr><th scope="col">Month</th><th scope="col">Bookings</th><th scope="col">Revenue</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month}>
                  <th scope="row">{formatMonthYear(row.month)}</th>
                  <td>{formatNumber(row.bookings)}</td>
                  <td>{formatCurrency(row.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Dialog>
  );
}
