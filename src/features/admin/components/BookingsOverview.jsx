import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useDashboard } from "../hooks/useDashboard";
import { formatCompactCurrency, formatCurrency, formatNumber } from "../utils/format";
import { prefersReducedMotion } from "../utils/motion";
import { axisMax, formatPeriod, RANGES } from "../utils/reportMetrics";
import ChartColumns from "./ChartColumns";
import Icon from "./Icon";
import ReportCard from "./ReportCard";
import s from "../styles/AdminDashboard.module.css";
import r from "../styles/AdminReports.module.css";

const SERIES = [
  { key: "bookings", name: "Bookings", color: "#5726D4" },
  { key: "revenue", name: "Revenue", color: "#B197F5" },
];
const INSET = { top: 18, right: 50, bottom: 26, left: 44 };
const TICK = { fill: "#625B7C", fontSize: 12 };
const ticks = (max) => [0, 1, 2, 3, 4].map((step) => (step * max) / 4);

export default function BookingsOverview({ overview, setRange, onOpenSample }) {
  const { openPanel } = useDashboard();
  const [visible, setVisible] = useState({ bookings: true, revenue: true });
  const [width, setWidth] = useState(0);
  const { range, buckets } = overview;

  const controls = (
    <div className={r.segments} role="group" aria-label="Bookings overview period">
      {RANGES.map(({ key, label }) => (
        <button key={key} type="button" aria-pressed={key === range.key} onClick={() => key !== range.key && setRange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
  const card = { id: "report-bookings", icon: "chart", title: "Bookings Overview", controls };

  if (!buckets) {
    return (
      <ReportCard {...card} caption={`Latest ${range.days} days`}>
        <div className={r.unavailable} role="status">
          <Icon name="calendar" size={30} />
          <strong>Daily figures are not available</strong>
          <p>The admin demo data only stores monthly totals, so {range.label} cannot be shown.</p>
          <div>
            <button type="button" className={s.primaryButton} onClick={() => setRange("1y")}>Show 1 Year</button>
            <button type="button" className={s.secondaryButton} onClick={onOpenSample}>Open sample report</button>
          </div>
        </div>
      </ReportCard>
    );
  }

  const max = {
    bookings: axisMax(Math.max(...buckets.map((bucket) => bucket.bookings))),
    revenue: axisMax(Math.max(...buckets.map((bucket) => bucket.revenue))),
  };
  const columnWidth = Math.max(0, width - INSET.left - INSET.right) / buckets.length;
  // Two labels side by side would collide, so only the first visible series has them.
  const labelled = columnWidth > 40 && SERIES.find(({ key }) => visible[key]).key;
  const skip = columnWidth ? Math.ceil((range.unit === "day" && buckets.length <= 7 ? 32 : 50) / columnWidth) - 1 : 0;
  const animation = { isAnimationActive: !prefersReducedMotion(), animationDuration: 300 };
  const empty = overview.bookings === 0 && overview.revenue === 0;

  return (
    <ReportCard
      {...card}
      caption={
        <>
          {formatPeriod(overview.from, overview.to)}{overview.monthly && " · monthly totals"} ·{" "}
          <button type="button" className={r.textButton} onClick={() => openPanel({ type: "report", view: "overview" })}>View data</button>
        </>
      }
    >
      <div className={r.legendRow}>
        <span aria-hidden="true">Bookings</span>
        <div className={r.legend} role="group" aria-label="Chart series">
          {SERIES.map(({ key, name, color }) => (
            <button
              key={key}
              type="button"
              aria-pressed={visible[key]}
              title={visible[key] ? `Hide ${name}` : `Show ${name}`}
              // The last visible series cannot be switched off.
              disabled={visible[key] && !SERIES.some((other) => other.key !== key && visible[other.key])}
              onClick={() => setVisible({ ...visible, [key]: !visible[key] })}
            >
              <i style={{ background: color }} />{name}
            </button>
          ))}
        </div>
        <span aria-hidden="true">Revenue (₹)</span>
      </div>
      <div className={r.overviewChart}>
        <ResponsiveContainer width="100%" height="100%" onResize={setWidth}>
          <BarChart data={buckets} margin={{ top: INSET.top, right: 0, bottom: 0, left: 0 }} barGap={columnWidth < 14 ? 0 : 2} barCategoryGap={columnWidth < 14 ? "6%" : "22%"} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#EBE6F6" />
            <XAxis dataKey="key" height={INSET.bottom} tick={TICK} tickLine={false} axisLine={{ stroke: "#D9D0EE" }} tickMargin={6} interval={skip} tickFormatter={(key) => buckets.find((bucket) => bucket.key === key)?.label ?? ""} />
            <YAxis yAxisId="bookings" width={INSET.left} domain={[0, max.bookings]} ticks={ticks(max.bookings)} tick={visible.bookings && TICK} tickLine={false} axisLine={false} tickFormatter={formatNumber} />
            <YAxis yAxisId="revenue" orientation="right" width={INSET.right} domain={[0, max.revenue]} ticks={ticks(max.revenue)} tick={visible.revenue && TICK} tickLine={false} axisLine={false} tickFormatter={(value) => formatCompactCurrency(value, 2)} />
            {SERIES.filter(({ key }) => visible[key]).map(({ key, color }) => (
              <Bar key={key} yAxisId={key} dataKey={key} fill={color} maxBarSize={26} radius={[4, 4, 0, 0]} {...animation}>
                {key === labelled && (
                  <LabelList dataKey={key} position="top" offset={4} fill="#1D1451" fontSize={12} formatter={key === "revenue" ? (value) => formatCompactCurrency(value, 1) : formatNumber} />
                )}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
        <ChartColumns
          key={range.key}
          items={buckets}
          inset={INSET}
          label="Bookings and revenue by period. Use the arrow keys to move and Enter to open the details."
          describe={(bucket) => `${bucket.title}${bucket.partial ? " (partial)" : ""}: ${formatNumber(bucket.bookings)} bookings, ${formatCurrency(bucket.revenue)} revenue`}
          onSelect={(bucket) => openPanel({ type: "report", view: "bucket", id: bucket.key })}
          renderTooltip={(bucket) => (
            <>
              <strong>{bucket.title}{bucket.partial && " (partial)"}</strong>
              {visible.bookings && <span><i style={{ background: SERIES[0].color }} />Bookings <b>{formatNumber(bucket.bookings)}</b></span>}
              {visible.revenue && <span><i style={{ background: SERIES[1].color }} />Revenue <b>{formatCurrency(bucket.revenue)}</b></span>}
            </>
          )}
        />
        {empty && <p className={r.chartNote} role="status">No bookings or revenue in this period.</p>}
      </div>
    </ReportCard>
  );
}
