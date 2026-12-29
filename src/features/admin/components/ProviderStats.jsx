import { formatNumber } from "../utils/format";
import Icon from "./Icon";
import c from "../styles/AdminProviders.module.css";

const CARDS = [
  { status: "", label: "Total Providers", icon: "users", tone: "Total" },
  { status: "Approved", label: "Approved Providers", icon: "shield", tone: "Total" },
  { status: "Pending", label: "Pending Verification", icon: "clock", tone: "Pending" },
  { status: "Suspended", label: "Suspended Providers", icon: "ban", tone: "Suspended" },
];

/** Totals of the whole list. Each card also works as a status filter. */
export default function ProviderStats({ total, counts, trends, selected, onSelect }) {
  return (
    <section className={c.stats} aria-label="Provider totals">
      {CARDS.map(({ status, label, icon, tone }) => {
        const trend = trends?.[status || "total"];
        return (
          <button
            key={label}
            type="button"
            className={c.stat}
            aria-pressed={status ? selected === status : undefined}
            onClick={() => onSelect(status)}
          >
            <span className={c.disc} data-tone={tone}>
              <Icon name={icon} size={25} />
            </span>
            <span className={c.statText}>
              <span>{label}</span>
              <strong>{formatNumber(status ? counts[status] : total)}</strong>
            </span>
            {trend && (
              <span className={c.trend}>
                <Icon name="arrowUp" size={11} />
                {trend}%
              </span>
            )}
          </button>
        );
      })}
    </section>
  );
}
