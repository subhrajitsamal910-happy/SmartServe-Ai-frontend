import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { bookingOverview, countTicks, OVERVIEW_RANGES } from "../../utils/dashboardMetrics";
import { plural } from "../../utils/providerSchedule";
import FilledIcon from "../FilledIcon";
import ChartTip from "./ChartTip";
import PeriodSelect from "./PeriodSelect";
import d from "../../styles/ProviderDashboard.module.css";

const TICK = { fill: "#4a4168", fontSize: 12.5 };
const describe = ({ total, completed, cancelled }) => [plural(total, "booking"), `${completed} completed, ${cancelled} cancelled`];

export default function BookingOverview({ bookings, today }) {
  const [range, setRange] = useState("6m");
  const data = useMemo(() => bookingOverview(bookings, range, today), [bookings, range, today]);
  const ticks = countTicks(data.map(({ total }) => total));
  const empty = data.every(({ total }) => total === 0);
  return (
    <section className={`${d.card} ${d.overview}`} aria-labelledby="booking-overview">
      <header>
        <h2 id="booking-overview"><FilledIcon name="chart" size={21} /> Booking Overview</h2>
        <PeriodSelect label="Period of the booking overview" options={OVERVIEW_RANGES} value={range} onChange={setRange} />
      </header>
      <div className={d.chart} aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 22, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <defs>
              <linearGradient id="bookings-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6937ed" stopOpacity="0.3" />
                <stop offset="1" stopColor="#6937ed" stopOpacity="0.03" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#ece6f8" />
            <XAxis dataKey="key" tickFormatter={(key) => data.find((bucket) => bucket.key === key)?.label ?? ""} tick={TICK} tickLine={false} axisLine={{ stroke: "#d9cff2" }} minTickGap={14} interval="preserveStartEnd" />
            <YAxis width={34} ticks={ticks} domain={[0, ticks.at(-1)]} interval={0} tick={TICK} tickLine={false} axisLine={false} />
            {!empty && <Tooltip content={<ChartTip describe={describe} />} cursor={{ stroke: "#d9cff2" }} />}
            <Area type="monotone" dataKey="total" stroke="#5726d4" strokeWidth={2.4} fill="url(#bookings-fill)" dot={{ r: data.length > 14 ? 2.5 : 4.5, fill: "#5726d4", fillOpacity: 1, strokeWidth: 0 }} activeDot={{ r: 6, fill: "#5726d4" }} animationDuration={450} />
          </AreaChart>
        </ResponsiveContainer>
        {empty && <p className={d.noData}>No bookings in this period</p>}
      </div>
      <ul className={d.srOnly} aria-label="Bookings per period">
        {data.map((bucket) => <li key={bucket.key}>{bucket.title}: {describe(bucket).join(", ")}</li>)}
      </ul>
    </section>
  );
}
