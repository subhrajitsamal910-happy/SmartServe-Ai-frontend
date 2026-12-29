import { useState } from "react";
import Icon from "../../../admin/components/Icon";
import { sortDays, totalsOf } from "../../utils/earningsMetrics";
import { formatMoney, longDate, plural } from "../../utils/providerSchedule";
import p from "../../styles/ProviderLayout.module.css";
import e from "../../styles/ProviderEarnings.module.css";

const PAGE_SIZE = 7;

const rowDate = (date) => {
  const [weekday, ...rest] = longDate(date).split(", ");
  return `${rest.join(", ")} (${weekday})`;
};

export default function EarningsDetails({ days, onOpenDay }) {
  const [sort, setSort] = useState({ key: "date", descending: true });
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(days.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const visible = sortDays(days, sort).slice(start, start + PAGE_SIZE);
  const total = totalsOf(days.flatMap((day) => day.bookings));

  const heading = (key, label) => {
    const active = sort.key === key;
    return (
      <th scope="col" aria-sort={active ? (sort.descending ? "descending" : "ascending") : "none"}>
        <button
          type="button"
          onClick={() => {
            setSort({ key, descending: active ? !sort.descending : true });
            setPage(1);
          }}
        >
          {label} <Icon name={active && !sort.descending ? "arrowUp" : "arrowDown"} size={13} />
        </button>
      </th>
    );
  };

  return (
    <section className={`${e.card} ${e.details}`} aria-labelledby="earnings-details">
      <h2 id="earnings-details"><Icon name="calendar" size={20} /> Earnings Details</h2>
      <div className={e.tableWrap} role="region" aria-label="Earnings per day" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {heading("date", "Date")}
              <th scope="col">Total Bookings</th>
              <th scope="col">Completed</th>
              <th scope="col">Cancelled</th>
              {heading("credited", "Earnings")}
            </tr>
          </thead>
          <tbody>
            {visible.map((day) => (
              <tr key={day.date}>
                <th scope="row"><button type="button" onClick={() => onOpenDay(day.date)}>{rowDate(day.date)}</button></th>
                <td>{day.total}</td>
                <td>{day.completed}</td>
                <td>{day.cancelled}</td>
                <td>{formatMoney(day.credited / 100)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total, {plural(days.length, "day")}</th>
              <td>{total.total}</td>
              <td>{total.completed}</td>
              <td>{total.cancelled}</td>
              <td>{formatMoney(total.credited / 100)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {pages > 1 && (
        <nav className={e.pager} aria-label="Earnings pages">
          <span role="status">{start + 1}–{start + visible.length} of {days.length} days · page {current} of {pages}</span>
          <button type="button" className={p.secondary} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          <button type="button" className={p.secondary} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </nav>
      )}
    </section>
  );
}
