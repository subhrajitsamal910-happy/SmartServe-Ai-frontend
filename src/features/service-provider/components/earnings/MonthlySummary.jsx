import { useState } from "react";
import { downloadCsv } from "../../../admin/utils/csv";
import Icon from "../../../admin/components/Icon";
import { useProviderUi } from "../../hooks/useProviderSchedule";
import { monthlyReport } from "../../utils/earningsReport";
import { formatMoney, longDate } from "../../utils/providerSchedule";
import { Growth } from "./EarningsCards";
import e from "../../styles/ProviderEarnings.module.css";

export default function MonthlySummary({ month, bookings, today, onOpen }) {
  const { showToast } = useProviderUi();
  const [busy, setBusy] = useState(false);
  const empty = month.total === 0;
  const rows = [
    { view: "month", icon: "calendar", label: "Total Bookings", value: month.total },
    { view: "completed", icon: "star", label: "Completed Services", value: month.completed },
    { view: "pending", icon: "wallet", label: "Pending Amount", value: formatMoney(month.pending / 100) },
  ];

  const download = () => {
    setBusy(true); // a double click must not save the file twice
    setTimeout(() => setBusy(false), 1200);
    try {
      const { filename, rows: lines } = monthlyReport(bookings, today);
      downloadCsv(lines, filename);
    } catch {
      showToast("The report could not be prepared. Please try again.", "error");
    }
  };

  return (
    <section className={e.month} aria-labelledby="month-summary">
      <h2 id="month-summary"><Icon name="chart" size={19} /> This Month Summary</h2>
      <div className={e.monthTotal}>
        <p><strong>{formatMoney(month.credited / 100)}</strong>Total Earnings</p>
        <p><Growth value={month.growth} period="month" /><small>{month.growth === null ? "No previous earnings" : "vs Last Month"}</small></p>
      </div>
      <ul>
        {rows.map(({ view, icon, label, value }) => (
          <li key={view}>
            <button type="button" onClick={() => onOpen(view)}><Icon name={icon} size={18} /><span>{label}</span><strong>{value}</strong></button>
          </li>
        ))}
      </ul>
      <button type="button" className={e.download} disabled={busy || empty} aria-describedby="report-period" title={`${longDate(month.from)} to ${longDate(month.to)}`} onClick={download}>
        <Icon name="download" size={18} /> Download Report
      </button>
      <p id="report-period" className={empty ? e.noReport : undefined} hidden={!empty}>
        {empty ? "No bookings this month, so there is nothing to export." : `CSV file for ${longDate(month.from)} to ${longDate(month.to)}`}
      </p>
    </section>
  );
}
