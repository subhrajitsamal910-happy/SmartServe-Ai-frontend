import { useEffect, useRef, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { axisTicks, formatTick } from "../../utils/earningsMetrics";
import { formatMoney, longDate, plural, shortDate } from "../../utils/providerSchedule";
import e from "../../styles/ProviderEarnings.module.css";

const HEIGHT = 246;
const AXIS_WIDTH = 42;
const AXIS_HEIGHT = 42;
const TOP = 26;
const RIGHT = 6;
const LABEL_WIDTH = 64; // room that one value and date label needs
const TICK = { fill: "#4a4168", fontSize: 12 };

const counts = (day) => `${plural(day.total, "booking")}, ${day.completed} completed, ${day.cancelled} cancelled`;

function DateTick({ x, y, payload }) {
  const [weekday] = longDate(payload.value).split(",");
  return (
    <text x={x} y={y + 8} textAnchor="middle" fill="#2b2058" fontSize="12">
      <tspan fontWeight="600">{weekday}</tspan>
      <tspan x={x} dy="15">{shortDate(payload.value)}</tspan>
    </text>
  );
}

/** Line of the credited amount per day. Every point is a button; the arrow keys move between them. */
export default function EarningsChart({ days, label, onOpenDay }) {
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  const [focused, setFocused] = useState(days.length - 1);
  const [tip, setTip] = useState(null); // { index, x, y }

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const data = days.map((day) => ({ date: day.date, value: day.credited / 100 }));
  const ticks = axisTicks(data.map(({ value }) => value));
  const inset = days.length > 1 ? 34 : 0;
  const plot = Math.max(0, width - AXIS_WIDTH - RIGHT - 2 * inset);
  const gap = days.length > 1 ? plot / (days.length - 1) : plot;
  // Labels are thinned from the newest day backwards; the points stay.
  const every = gap > 0 ? Math.ceil(LABEL_WIDTH / gap) : days.length;
  const labelled = (index) => (days.length - 1 - index) % every === 0;

  const onKeyDown = (event, index) => {
    const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: days.length - 1 }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      box.current.querySelector(`[data-index="${target}"]`)?.focus();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setTip(null);
      onOpenDay(days[index].date);
    } else if (event.key === "Escape") {
      setTip(null);
    }
  };

  // Same scales as the chart below.
  const position = (index) => ({
    cx: AXIS_WIDTH + inset + (days.length > 1 ? index * gap : plot / 2),
    cy: TOP + ((ticks.at(-1) - data[index].value) / (ticks.at(-1) - ticks[0])) * (HEIGHT - AXIS_HEIGHT - TOP),
  });

  const renderPoint = (day, index) => {
    const { cx, cy } = position(index);
    const text = formatMoney(day.credited / 100);
    const pill = text.length * 6.6 + 12;
    const show = () => setTip({ index, x: cx, y: cy });
    return (
      <g
        key={day.date}
        role="button"
        data-index={index}
        tabIndex={index === Math.min(focused, days.length - 1) ? 0 : -1}
        aria-label={`${longDate(day.date)}: ${text} credited, ${counts(day)}`}
        className={e.point}
        onPointerEnter={show}
        onPointerLeave={() => setTip(null)}
        onFocus={(event) => {
          setFocused(index);
          if (event.currentTarget.matches(":focus-visible")) show();
        }}
        onBlur={() => setTip(null)}
        onKeyDown={(event) => onKeyDown(event, index)}
        onClick={() => {
          setTip(null);
          onOpenDay(day.date);
        }}
      >
        <rect x={cx - gap / 2} y={0} width={gap} height={HEIGHT - AXIS_HEIGHT} fill="transparent" />
        <circle cx={cx} cy={cy} r={gap < 14 ? 2.5 : 4.5} />
        {labelled(index) && (
          <>
            <rect className={e.pointLabel} x={cx - pill / 2} y={cy - 27} width={pill} height={18} rx={5} />
            <text x={cx} y={cy - 14} textAnchor="middle">{text}</text>
          </>
        )}
      </g>
    );
  };

  const day = tip && days[tip.index];
  return (
    <div ref={box} className={e.chart} role="group" aria-label={`Earnings per day, ${label}. Use the arrow keys to move between days.`}>
      {width > 0 && (
        <AreaChart width={width} height={HEIGHT} data={data} margin={{ top: TOP, right: RIGHT, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <defs>
            <linearGradient id="earnings-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6937ed" stopOpacity="0.28" />
              <stop offset="1" stopColor="#6937ed" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#ece6f8" vertical={gap > 24} />
          <XAxis
            dataKey="date"
            height={AXIS_HEIGHT}
            padding={{ left: inset, right: inset }}
            ticks={data.filter((_, index) => labelled(index)).map(({ date }) => date)}
            interval={0}
            tick={<DateTick />}
            tickLine={false}
            axisLine={{ stroke: "#d9cff2" }}
          />
          <YAxis width={AXIS_WIDTH} domain={[ticks[0], ticks.at(-1)]} ticks={ticks} interval={0} tickFormatter={formatTick} tick={TICK} tickLine={false} axisLine={false} />
          {/* "monotone" never rises above or falls below the real values between two days. */}
          <Area type="monotone" dataKey="value" baseValue={0} stroke="#5726d4" strokeWidth={2.2} fill="url(#earnings-fill)" dot={false} activeDot={false} isAnimationActive={false} />
        </AreaChart>
      )}
      {/* Drawn here because the chart library recreates its own points on every update, which would lose the focus. */}
      {width > 0 && <svg className={e.points} width={width} height={HEIGHT}>{days.map(renderPoint)}</svg>}
      {day && (
        <div className={e.tip} data-below={tip.y < 92 || undefined} aria-hidden="true" style={{ left: Math.min(Math.max(tip.x, 122), width - 122), top: tip.y }}>
          <strong>{longDate(day.date)}</strong>
          <span>{formatMoney(day.credited / 100)} credited</span>
          <small>{counts(day)}</small>
        </div>
      )}
    </div>
  );
}
