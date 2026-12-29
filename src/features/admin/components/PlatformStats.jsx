import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useDashboard } from "../hooks/useDashboard";
import { prefersReducedMotion } from "../utils/motion";
import CardHeader from "./CardHeader";
import s from "../styles/AdminDashboard.module.css";

export default function PlatformStats() {
  const { data } = useDashboard();
  const [selectedKey, setSelectedKey] = useState("customers");
  const segments = data.platformStats;
  const selected = segments.find((segment) => segment.key === selectedKey) ?? segments[0];

  return (
    <section className={`${s.card} ${s.statsCard}`}>
      <CardHeader icon="donut" title="Platform Stats" />
      <div className={s.donutLayout}>
        <div className={s.donut}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={segments}
                dataKey="value"
                nameKey="name"
                innerRadius="62%"
                outerRadius="96%"
                startAngle={90}
                endAngle={-270}
                stroke="#fff"
                strokeWidth={2}
                isAnimationActive={!prefersReducedMotion()}
                animationDuration={300}
                onClick={(_, index) => setSelectedKey(segments[index].key)}
              >
                {segments.map((segment) => (
                  <Cell
                    key={segment.key}
                    fill={segment.color}
                    fillOpacity={segment.key === selected.key ? 1 : 0.7}
                    cursor="pointer"
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value}%`, name]}
                wrapperStyle={{ zIndex: 2 }}
                contentStyle={{ borderRadius: 10, border: "1px solid #EBE6F6", fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className={s.donutCenter} aria-live="polite">
            <strong>{selected.value}%</strong>
            <span>{selected.name}</span>
          </div>
        </div>
        <ul className={s.donutLegend}>
          {segments.map((segment) => (
            <li key={segment.key}>
              <button
                type="button"
                aria-pressed={segment.key === selected.key}
                onClick={() => setSelectedKey(segment.key)}
              >
                <i style={{ background: segment.color }} />
                <span>{segment.name}</span>
                <strong>{segment.value}%</strong>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className={s.sampleNote}>Sample platform activity share</p>
    </section>
  );
}
