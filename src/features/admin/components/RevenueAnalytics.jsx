import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useDashboard } from "../hooks/useDashboard";
import { formatCompactCurrency, formatCurrency } from "../utils/format";
import { prefersReducedMotion } from "../utils/motion";
import { axisMax, formatPeriod } from "../utils/reportMetrics";
import ChartColumns from "./ChartColumns";
import GrowthPill from "./GrowthPill";
import ReportCard from "./ReportCard";
import r from "../styles/AdminReports.module.css";

const COLOR = "#5726D4";
const INSET = { top: 22, right: 6, bottom: 26, left: 50 };
const TICK = { fill: "#625B7C", fontSize: 12 };

export default function RevenueAnalytics({ revenue }) {
  const { openPanel } = useDashboard();
  const { months, peak } = revenue;
  const max = axisMax(peak?.revenue ?? 0);
  const partial = months.find((month) => month.partial);

  const renderDot = ({ key, cx, cy, payload }) => {
    const isPeak = payload.key === peak?.key;
    return (
      <g key={key}>
        <circle cx={cx} cy={cy} r={isPeak ? 5.5 : 4} fill={isPeak ? "#fff" : COLOR} stroke={isPeak ? COLOR : "#fff"} strokeWidth={isPeak ? 3 : 2} />
        {isPeak && <text x={cx} y={cy - 11} textAnchor="middle" fill="#1D1451" fontSize={12} fontWeight={700} stroke="#fff" strokeWidth={4} paintOrder="stroke">{formatCompactCurrency(payload.revenue, 2)}</text>}
      </g>
    );
  };

  return (
    <ReportCard
      id="report-revenue"
      icon="trend"
      title="Revenue Analytics"
      caption={months.length ? `${formatPeriod(revenue.from, revenue.to)}${partial ? ` · ${partial.label} is partial` : ""}` : "No months recorded"}
      action={{ label: "View Details", onClick: () => openPanel({ type: "report", view: "revenue" }) }}
    >
      {months.length === 0 ? (
        <p className={r.empty}>No revenue has been recorded yet.</p>
      ) : (
        <div className={r.revenueChart}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={months} margin={{ top: INSET.top, right: INSET.right, bottom: 0, left: 0 }} accessibilityLayer={false}>
              <defs>
                <linearGradient id="report-revenue-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLOR} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={COLOR} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#EBE6F6" />
              <XAxis dataKey="key" scale="band" height={INSET.bottom} interval={0} tick={TICK} tickLine={false} axisLine={{ stroke: "#D9D0EE" }} tickMargin={6} tickFormatter={(key) => months.find((month) => month.key === key)?.label.slice(0, 3) ?? ""} />
              <YAxis width={INSET.left} domain={[0, max]} ticks={[0, max / 4, max / 2, (3 * max) / 4, max]} tick={TICK} tickLine={false} axisLine={false} tickFormatter={(value) => formatCompactCurrency(value, 2)} />
              <Area type="monotone" dataKey="revenue" stroke={COLOR} strokeWidth={2.5} fill="url(#report-revenue-fill)" dot={renderDot} activeDot={false} isAnimationActive={!prefersReducedMotion()} animationDuration={300} />
            </AreaChart>
          </ResponsiveContainer>
          <ChartColumns
            items={months}
            inset={INSET}
            label="Revenue by month. Use the arrow keys to move and Enter to open the month."
            describe={(month) => `${month.title}${month.partial ? " (partial)" : ""}: ${formatCurrency(month.revenue)}`}
            onSelect={(month) => openPanel({ type: "report", view: "month", id: month.key })}
            renderTooltip={(month) => (
              <>
                <strong>{month.title}{month.partial && " (partial)"}</strong>
                <span><i style={{ background: COLOR }} />Revenue <b>{formatCurrency(month.revenue)}</b></span>
                {month.change !== null && <span>Against the month before <GrowthPill change={month.change} basis="against the month before" /></span>}
              </>
            )}
          />
        </div>
      )}
    </ReportCard>
  );
}
