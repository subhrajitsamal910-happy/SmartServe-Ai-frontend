import { useRef, useState } from "react";
import r from "../styles/AdminReports.module.css";

/**
 * One real button per chart column, laid over the plot area. It gives mouse, touch
 * and keyboard users the same tooltip and drill-down. Tab enters the chart once;
 * the arrow keys, Home and End move between columns.
 */
export default function ChartColumns({ items, inset, label, describe, renderTooltip, onSelect }) {
  const [active, setActive] = useState(null);
  const [cursor, setCursor] = useState(0);
  const groupRef = useRef(null);
  const tabStop = Math.min(cursor, items.length - 1);

  const onKeyDown = (event) => {
    if (event.key === "Escape") return setActive(null);
    const target = {
      ArrowLeft: tabStop - 1,
      ArrowRight: tabStop + 1,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (target === undefined) return undefined;
    event.preventDefault();
    return groupRef.current.children[Math.max(0, Math.min(items.length - 1, target))].focus();
  };

  const position = active === null ? 0 : (active + 0.5) / items.length;
  return (
    <div className={r.columns} style={inset}>
      <div
        ref={groupRef}
        className={r.columnButtons}
        role="group"
        aria-label={label}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setActive(null)}
      >
        {items.map((item, index) => (
          <button
            key={item.key}
            type="button"
            tabIndex={index === tabStop ? 0 : -1}
            className={index === active ? r.columnActive : ""}
            aria-label={describe(item)}
            onPointerEnter={() => setActive(index)}
            onFocus={() => {
              setCursor(index);
              setActive(index);
            }}
            onBlur={() => setActive(null)}
            onClick={() => onSelect(item)}
          />
        ))}
      </div>
      {active !== null && items[active] && (
        <div className={r.tooltip} style={{ left: `${position * 100}%`, transform: `translateX(-${position * 100}%)` }} aria-hidden="true">
          {renderTooltip(items[active])}
        </div>
      )}
    </div>
  );
}
