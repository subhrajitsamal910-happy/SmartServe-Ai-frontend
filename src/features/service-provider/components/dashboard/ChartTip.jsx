import d from "../../styles/ProviderDashboard.module.css";

/** Tooltip of the dashboard charts. `describe(bucket)` returns its lines. */
export default function ChartTip({ active, payload, describe }) {
  const bucket = active && payload?.[0]?.payload;
  if (!bucket) return null;
  const [main, ...rest] = describe(bucket);
  return (
    <div className={d.tip}>
      <span>{bucket.title}</span>
      <strong>{main}</strong>
      {rest.map((line) => <small key={line}>{line}</small>)}
    </div>
  );
}
