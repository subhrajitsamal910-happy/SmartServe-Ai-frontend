import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { useDashboard } from "../hooks/useDashboard";
import { formatNumber } from "../utils/format";
import { prefersReducedMotion } from "../utils/motion";
import { donutSlices, formatPeriod, formatShare } from "../utils/reportMetrics";
import ReportCard from "./ReportCard";
import r from "../styles/AdminReports.module.css";

const compactName = (name) => (name === "Home Cleaning" ? "Cleaning" : name);

export default function ServiceDistribution({ report }) {
  const { openPanel } = useDashboard();
  const [activeId, setActiveId] = useState(null);
  const slices = donutSlices(report.services);
  const total = slices.reduce((sum, slice) => sum + slice.bookings, 0);
  const active = slices.find((slice) => slice.id === activeId);
  const open = (slice) =>
    openPanel(slice.combines ? { type: "report", view: "services" } : { type: "report", view: "service", id: slice.id });

  return (
    <ReportCard id="report-distribution" icon="donut" title="Service Distribution" caption={formatPeriod(report.from, report.to)}>
      <div className={r.donutLayout}>
        <div className={r.donut}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false}>
              <Pie
                data={total ? slices : [{ id: "none", bookings: 1 }]}
                dataKey="bookings"
                nameKey="name"
                innerRadius="64%"
                outerRadius="97%"
                startAngle={90}
                endAngle={-270}
                stroke="#fff"
                strokeWidth={2}
                rootTabIndex={-1}
                isAnimationActive={!prefersReducedMotion()}
                animationDuration={300}
                onMouseEnter={(_, index) => total > 0 && setActiveId(slices[index].id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={(_, index) => total > 0 && open(slices[index])}
              >
                {total ? (
                  slices.map((slice) => (
                    <Cell key={slice.id} fill={slice.color} fillOpacity={active && active.id !== slice.id ? 0.35 : 1} cursor="pointer" />
                  ))
                ) : (
                  <Cell fill="#EBE6F6" />
                )}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className={r.donutCenter} aria-hidden="true">
            <strong>{formatNumber(active ? active.bookings : total)}</strong>
            <span>{active ? `${compactName(active.name)} · ${formatShare(active.share)}` : "Total Bookings"}</span>
          </div>
        </div>
        <ul className={r.donutLegend}>
          {slices.map((slice) => (
            <li key={slice.id}>
              <button
                type="button"
                className={slice.id === activeId ? r.legendActive : ""}
                aria-label={`${slice.name}: ${formatNumber(slice.bookings)} bookings, ${formatShare(slice.share)}`}
                title={slice.combines ? `${slice.combines} smaller services` : slice.name}
                onPointerEnter={() => setActiveId(slice.id)}
                onPointerLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(slice.id)}
                onBlur={() => setActiveId(null)}
                onClick={() => open(slice)}
              >
                <i style={{ background: slice.color }} />
                <span>{compactName(slice.name)}</span>
                <strong>{formatShare(slice.share)}</strong>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {total === 0 && <p className={r.note} role="status">No bookings have been made for any service yet.</p>}
      {total !== report.bookings.value && (
        <p className={r.note}>{formatNumber(report.bookings.value - total)} bookings are not assigned to a listed service.</p>
      )}
    </ReportCard>
  );
}
