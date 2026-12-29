import Icon from "../../../admin/components/Icon";
import { longDate, shortDate } from "../../utils/providerSchedule";
import EarningsChart from "./EarningsChart";
import RangeSelect from "./RangeSelect";
import e from "../../styles/ProviderEarnings.module.css";

export default function EarningsOverview({ headingRef, range, days, today, onRange, onOpenDay }) {
  const period = range.from === range.to ? longDate(range.to) : `${shortDate(range.from)} – ${longDate(range.to).slice(5)}`;
  return (
    <section className={e.card} aria-labelledby="earnings-overview">
      <header className={e.overviewHeader}>
        <Icon name="chart" size={21} />
        <h2 id="earnings-overview" ref={headingRef} tabIndex={-1}>Earnings Overview</h2>
        <span className={e.period} role="status">{period}</span>
        <RangeSelect range={range} today={today} onChange={onRange} />
      </header>
      <EarningsChart key={`${range.from}/${range.to}`} days={days} label={`${range.label}, ${period}`} onOpenDay={onOpenDay} />
      {days.every((day) => day.total === 0) && <p className={e.emptyRange}>There are no bookings in this period.</p>}
    </section>
  );
}
