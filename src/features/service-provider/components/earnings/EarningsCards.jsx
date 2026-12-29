import { Link } from "react-router-dom";
import Icon from "../../../admin/components/Icon";
import { REVIEWS_ROUTE } from "../../data/navigation";
import { formatMoney } from "../../utils/providerSchedule";
import p from "../../styles/ProviderLayout.module.css";
import e from "../../styles/ProviderEarnings.module.css";

/** Change against the same days of the previous period. */
export function Growth({ value, period }) {
  if (value === null) {
    return <span className={e.growth} title="No previous earnings"><span aria-hidden="true">—</span><span className={p.srOnly}>No previous earnings</span></span>;
  }
  const percent = Math.round(value);
  const tone = percent > 0 ? "up" : percent < 0 ? "down" : "same";
  return (
    <span className={e.growth} data-tone={tone} title={`Compared with the same days of the previous ${period}`}>
      {tone !== "same" && <Icon name={tone === "up" ? "arrowUp" : "arrowDown"} size={14} />}
      <span className={p.srOnly}>{{ up: "Up", down: "Down", same: "Changed by" }[tone]} </span>
      {Math.abs(percent)}%
      <span className={p.srOnly}> against the same days of the previous {period}</span>
    </span>
  );
}

function CardContent({ icon, tone, value, label }) {
  return (
    <>
      <span className={e.cardIcon} data-tone={tone} aria-hidden="true"><Icon name={icon} size={25} /></span>
      <span className={e.cardText}><strong>{value}</strong><span>{label}</span></span>
    </>
  );
}

export default function EarningsCards({ summary, rating, onOpenAll, onRange }) {
  return (
    <section className={e.cards} aria-label="Earnings figures">
      <button type="button" onClick={onOpenAll}>
        <CardContent icon="wallet" value={formatMoney(summary.lifetime.credited / 100)} label="Total Earnings" />
      </button>
      <button type="button" onClick={() => onRange("month")}>
        <CardContent icon="calendar" value={formatMoney(summary.month.credited / 100)} label="This Month" />
        <Growth value={summary.month.growth} period="month" />
      </button>
      <button type="button" onClick={() => onRange("week")}>
        <CardContent icon="coins" tone="gold" value={formatMoney(summary.week.credited / 100)} label="This Week" />
        <Growth value={summary.week.growth} period="week" />
      </button>
      <Link to={REVIEWS_ROUTE}>
        <CardContent icon="star" tone="gold" value={rating.average?.toFixed(1) ?? "—"} label={rating.average === null ? "No ratings yet" : "Average Rating"} />
      </Link>
    </section>
  );
}
