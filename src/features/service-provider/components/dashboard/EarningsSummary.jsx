import { useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EARNINGS_RANGES, earningsOverview } from "../../utils/dashboardMetrics";
import { formatMoney, plural } from "../../utils/providerSchedule";
import FilledIcon from "../FilledIcon";
import ChartTip from "./ChartTip";
import Growth from "./Growth";
import PeriodSelect from "./PeriodSelect";
import d from "../../styles/ProviderDashboard.module.css";

const TICK = { fill: "#4a4168", fontSize: 11 };
const describe = ({ credited, completed }) => [formatMoney(credited / 100), `${plural(completed, "completed job")}`];

export default function EarningsSummary({ bookings, today }) {
  const [range, setRange] = useState("month");
  const { credited, previous, growth, bars } = useMemo(() => earningsOverview(bookings, range, today), [bookings, range, today]);
  const { against } = EARNINGS_RANGES.find(({ id }) => id === range);
  const empty = bars.every((bar) => bar.credited === 0);
  return (
    <section className={`${d.card} ${d.earnings}`} aria-labelledby="earnings-summary">
      <header>
        <h2 id="earnings-summary"><FilledIcon name="wallet" size={21} /> Earnings Summary</h2>
        <PeriodSelect label="Period of the earnings summary" options={EARNINGS_RANGES} value={range} onChange={setRange} />
      </header>
      <div className={d.earningsBody}>
        <div className={d.amount} role="status">
          <strong>{formatMoney(credited / 100)}</strong>
          {growth === null ? (
            <span className={d.growth} data-tone="same">Nothing earned {against}</span>
          ) : (
            <Growth value={growth} title={`${formatMoney(previous / 100)} in the same part of the period before`}> from {against}</Growth>
          )}
        </div>
        <div className={d.bars} aria-hidden="true">
          {empty ? <p className={d.noData}>No earnings yet</p> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bars} margin={{ top: 6, right: 0, bottom: 0, left: 0 }} barCategoryGap="16%" accessibilityLayer={false}>
                <defs>
                  <linearGradient id="earned-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a28dc" /><stop offset="1" stopColor="#8f6cf6" /></linearGradient>
                </defs>
                <XAxis dataKey="key" height={18} tickFormatter={(key) => bars.find((bar) => bar.key === key)?.label ?? ""} tick={TICK} tickLine={false} axisLine={{ stroke: "#d9cff2" }} minTickGap={6} />
                <YAxis hide domain={[0, "dataMax"]} />
                <Tooltip content={<ChartTip describe={describe} />} cursor={{ fill: "#6937ed", fillOpacity: 0.08 }} />
                <Bar dataKey="credited" fill="url(#earned-bar)" radius={[3, 3, 0, 0]} maxBarSize={30} animationDuration={450} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
      <ul className={d.srOnly} aria-label="Earnings per period">
        {bars.map((bar) => <li key={bar.key}>{bar.title}: {describe(bar).join(", ")}</li>)}
      </ul>
    </section>
  );
}
