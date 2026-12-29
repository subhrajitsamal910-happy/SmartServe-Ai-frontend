import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PERIOD_OPTIONS } from "../data/dashboardData";
import { useDashboard } from "../hooks/useDashboard";
import { prefersReducedMotion } from "../utils/motion";
import { formatCompactCurrency, formatCurrency, formatMonth, formatMonthYear, formatNumber } from "../utils/format";
import CardHeader from "./CardHeader";
import s from "../styles/AdminDashboard.module.css";

const BOOKINGS = "#5726D4";
const REVENUE = "#B197F5";

// The revenue axis leaves headroom so its line sits below bookings instead of over it.

function OverviewTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { month, bookings, revenue } = payload[0].payload;
  return (
    <div className={s.chartTooltip}>
      <strong>{formatMonthYear(month)}</strong>
      <span><i style={{ background: BOOKINGS }} />Bookings <b>{formatNumber(bookings)}</b></span>
      <span><i style={{ background: REVENUE }} />Revenue <b>{formatCurrency(revenue)}</b></span>
    </div>
  );
}

export default function PlatformOverview() {
  const { data } = useDashboard();
  const [period, setPeriod] = useState(6);
  const [narrow, setNarrow] = useState(false);
  const rows = data.overview.slice(-period);
  const shortNames = period === 12 || narrow;
  const tick = { fill: "#625B7C", fontSize: 12 };
  const series = { type: "monotone", strokeWidth: 2.5, isAnimationActive: !prefersReducedMotion(), animationDuration: 300 };

  return (
    <section className={`${s.card} ${s.overviewCard}`}>
      <CardHeader icon="trend" title="Platform Overview">
        <select
          className={s.select}
          value={period}
          onChange={(event) => setPeriod(Number(event.target.value))}
          aria-label="Chart period"
        >
          {PERIOD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </CardHeader>
      <ul className={s.chartLegend}>
        <li><i style={{ background: BOOKINGS }} />Bookings (left axis)</li>
        <li><i style={{ background: REVENUE }} />Revenue (right axis)</li>
      </ul>
      <div className={s.overviewChart}>
        <ResponsiveContainer width="100%" height="100%" onResize={(width) => setNarrow(width < 480)}>
          <AreaChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="admin-bookings-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={BOOKINGS} stopOpacity={0.28} />
                <stop offset="100%" stopColor={BOOKINGS} stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="admin-revenue-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={REVENUE} stopOpacity={0.3} />
                <stop offset="100%" stopColor={REVENUE} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#EBE6F6" />
            <XAxis
              dataKey="month"
              tick={tick}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              padding={{ left: 18, right: 18 }}
              tickFormatter={(month) => (shortNames ? formatMonth(month).slice(0, 3) : formatMonth(month))}
            />
            <YAxis yAxisId="bookings" domain={[0, (max) => Math.ceil(max / 500) * 500]} tickCount={5} tick={tick} tickLine={false} axisLine={false} width={44} tickFormatter={formatNumber} />
            <YAxis yAxisId="revenue" orientation="right" domain={[0, (max) => Math.ceil((max * 1.6) / 50000) * 50000]} tickCount={5} tick={tick} tickLine={false} axisLine={false} width={48} tickFormatter={formatCompactCurrency} />
            <Tooltip content={<OverviewTooltip />} cursor={{ stroke: "#C4B0F7", strokeDasharray: "4 4" }} />
            <Area {...series} yAxisId="revenue" dataKey="revenue" name="Revenue" stroke={REVENUE} fill="url(#admin-revenue-fill)" dot={{ r: 4, fill: REVENUE, fillOpacity: 1, stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 6 }} />
            <Area {...series} yAxisId="bookings" dataKey="bookings" name="Bookings" stroke={BOOKINGS} fill="url(#admin-bookings-fill)" dot={{ r: 4, fill: BOOKINGS, fillOpacity: 1, stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 6 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
