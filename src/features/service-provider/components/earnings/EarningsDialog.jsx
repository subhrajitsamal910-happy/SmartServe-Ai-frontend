import { Link, useSearchParams } from "react-router-dom";
import { dayLink } from "../../data/navigation";
import { monthlyTotals, pendingPaise, totalsOf } from "../../utils/earningsMetrics";
import { creditedPaise, formatMoney, longDate, monthName, plural } from "../../utils/providerSchedule";
import Modal from "../Modal";
import p from "../../styles/ProviderLayout.module.css";
import e from "../../styles/ProviderEarnings.module.css";

const money = (paise) => formatMoney(paise / 100);

function BookingLines({ bookings, showDate }) {
  const [params] = useSearchParams();
  const link = (id) => {
    const next = new URLSearchParams(params);
    next.set("booking", id);
    return `?${next}`;
  };
  return (
    <ul className={e.lines}>
      {bookings.map((booking) => {
        const pending = pendingPaise(booking);
        return (
          <li key={booking.id}>
            <div>
              <Link to={link(booking.id)}>{booking.serviceName}</Link>
              <small>#{booking.id}{booking.transactionId && ` · ${booking.transactionId}`}{showDate && ` · ${longDate(booking.date)}`}</small>
            </div>
            <span className={p.pill} data-tone={booking.status}>{booking.status}</span>
            <div>
              <strong>{money(creditedPaise(booking))}</strong>
              <small>{pending > 0 ? `${money(pending)} pending` : `Price ${formatMoney(booking.amount)}`}</small>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Window({ title, scope, totals, onClose, children }) {
  return (
    <Modal title={title} icon="wallet" size="wide" onClose={onClose} footer={<button type="button" className={p.secondary} onClick={onClose}>Close</button>}>
      {scope && <p className={p.muted}>{scope}</p>}
      <dl className={e.figures}>
        <div><dt>Credited</dt><dd>{money(totals.credited)}</dd></div>
        <div><dt>Pending</dt><dd>{money(totals.pending)}</dd></div>
        <div><dt>Bookings</dt><dd>{totals.total}</dd></div>
        <div><dt>Completed</dt><dd>{totals.completed}</dd></div>
        <div><dt>Cancelled</dt><dd>{totals.cancelled}</dd></div>
      </dl>
      {children}
      <p className={`${p.muted} ${e.basis}`}>Earnings are paid, completed bookings, counted on the day of the service. Unpaid work is listed as pending, and cancelled bookings earn nothing.</p>
    </Modal>
  );
}

export function DayDialog({ day, onClose }) {
  return (
    <Window title={longDate(day.date)} totals={day} onClose={onClose}>
      {day.total === 0 ? <p className={p.empty}>There were no bookings on this day.</p> : <BookingLines bookings={day.bookings} />}
      <p className={e.dayLink}><Link to={dayLink(day.date)}>Open this day in Active Services</Link></p>
    </Window>
  );
}

const MONTH_VIEWS = {
  month: { title: "Total Bookings", keep: () => true },
  completed: { title: "Completed Services", keep: (booking) => booking.status === "Completed" },
  pending: { title: "Pending Amount", keep: (booking) => pendingPaise(booking) > 0 },
};

/** Bookings behind one figure of This Month Summary. `bookings` are this month's. */
export function MonthDialog({ view, month, bookings, onClose }) {
  const { title, keep } = MONTH_VIEWS[view];
  const list = bookings.filter(keep).sort((a, b) => b.date.localeCompare(a.date) || a.start.localeCompare(b.start));
  return (
    <Window title={title} scope={`This month: ${longDate(month.from)} to ${longDate(month.to)}`} totals={totalsOf(list)} onClose={onClose}>
      {list.length === 0 ? <p className={p.empty}>Nothing to show for this month.</p> : <BookingLines bookings={list} showDate />}
    </Window>
  );
}

export function LifetimeDialog({ history, today, onClose }) {
  return (
    <Window title="Total Earnings" scope={`All bookings up to ${longDate(today)}`} totals={totalsOf(history)} onClose={onClose}>
      {history.length === 0 && <p className={p.empty}>There are no bookings yet.</p>}
      <ul className={e.lines}>
        {monthlyTotals(history).map((item) => (
          <li key={item.month}>
            <div><strong>{monthName(`${item.month}-01`)}</strong><small>{plural(item.total, "booking")}, {item.completed} completed</small></div>
            <div>
              <strong>{money(item.credited)}</strong>
              {item.pending > 0 && <small>{money(item.pending)} pending</small>}
            </div>
          </li>
        ))}
      </ul>
    </Window>
  );
}
