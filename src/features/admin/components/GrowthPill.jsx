import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import r from "../styles/AdminReports.module.css";

/** Comparison with an earlier period. Renders nothing when there is none. */
export default function GrowthPill({ change, basis }) {
  if (change === null || change === undefined) return null;
  if (change === "new") return <span className={`${r.growth} ${r.up}`} title={basis}>New<span className={s.srOnly}>, {basis}</span></span>;
  const tone = change > 0 ? r.up : change < 0 ? r.down : r.flat;
  return (
    <span className={`${r.growth} ${tone}`} title={basis}>
      {change !== 0 && <Icon name={change > 0 ? "arrowUp" : "arrowDown"} size={11} />}
      <span className={s.srOnly}>{change > 0 ? "Up " : change < 0 ? "Down " : "Unchanged, "}</span>
      {Math.abs(change)}%
      <span className={s.srOnly}>, {basis}</span>
    </span>
  );
}
