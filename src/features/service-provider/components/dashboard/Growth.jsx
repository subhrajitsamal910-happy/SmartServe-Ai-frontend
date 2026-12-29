import d from "../../styles/ProviderDashboard.module.css";

/** Pill with a change such as "↑ 12%". `title` says what is compared. */
export default function Growth({ value, unit = "%", title, children }) {
  const amount = Math.round(value);
  const [tone, arrow, word] = amount > 0 ? ["up", "↑", "up"] : amount < 0 ? ["down", "↓", "down"] : ["same", "", "unchanged"];
  return (
    <span className={d.growth} data-tone={tone} title={title}>
      <span aria-hidden="true">{arrow} </span><span className={d.srOnly}>{word} </span>
      {Math.abs(amount).toLocaleString("en-IN")}{unit}{children}
    </span>
  );
}
