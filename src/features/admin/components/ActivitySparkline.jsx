import { useState } from "react";
import { formatNumber } from "../utils/format";
import p from "../styles/AdminProfile.module.css";

const TOP = 34; // percent of the height kept free for the callout
const BOTTOM = 88;

function toPositions(points) {
  const low = Math.min(...points);
  const range = Math.max(...points) - low || 1;
  const steps = Math.max(points.length - 1, 1);
  return points.map((value, index) => ({
    x: (index / steps) * 100,
    y: BOTTOM - ((value - low) / range) * (BOTTOM - TOP),
  }));
}

/** Smooth curve: each segment leaves and arrives horizontally. */
function toPath(positions) {
  return positions.reduce((path, { x, y }, index) => {
    if (index === 0) return `M${x} ${y}`;
    const previous = positions[index - 1];
    const middle = (previous.x + x) / 2;
    return `${path} C${middle} ${previous.y} ${middle} ${y} ${x} ${y}`;
  }, "");
}

/**
 * Area chart of total actions. An invisible range input on top provides
 * pointer, touch and keyboard selection, and announces the exact value.
 */
export default function ActivitySparkline({ points }) {
  const last = points.length - 1;
  const [selected, setSelected] = useState(last);
  const positions = toPositions(points);
  const line = toPath(positions);
  const active = positions[selected];
  const edge = selected === 0 ? p.calloutStart : selected === last ? p.calloutEnd : "";

  return (
    <div className={p.sparkline}>
      <div className={p.plot} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="admin-actions-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="20%" stopColor="#8B5CF6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={`${line} L100 100 L0 100Z`} fill="url(#admin-actions-fill)" />
          <path d={line} fill="none" stroke="#5E2AE3" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {positions.map(({ x, y }, index) => (
          <i key={x} className={index === selected ? p.dotActive : ""} style={{ left: `${x}%`, top: `${y}%` }} />
        ))}
        <b className={edge} style={{ left: `${active.x}%`, top: `${active.y}%` }}>
          {(points[selected] / 1000).toFixed(1)}K
        </b>
      </div>
      <input
        type="range"
        min="0"
        max={last}
        step="1"
        value={selected}
        onChange={(event) => setSelected(Number(event.target.value))}
        aria-label="Total actions over time"
        aria-valuetext={`Point ${selected + 1} of ${points.length}: ${formatNumber(points[selected])} actions`}
      />
    </div>
  );
}
