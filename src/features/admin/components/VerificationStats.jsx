import { formatNumber } from "../utils/format";
import Icon from "./Icon";
import v from "../styles/AdminProviderVerification.module.css";

const CARDS = [
  { status: "", label: "Total Providers", icon: "users", tone: "Total" },
  { status: "Pending", label: "Pending Verification", icon: "clock", tone: "Pending" },
  { status: "Approved", label: "Verified Providers", icon: "check", tone: "Approved" },
  { status: "Rejected", label: "Rejected Applications", icon: "close", tone: "Rejected" },
];

/** Totals of all providers, whatever the search and filters are. */
export default function VerificationStats({ total, counts, trends, onSelect }) {
  return (
    <section className={v.stats} aria-label="Verification totals">
      {CARDS.map(({ status, label, icon, tone }) => {
        const trend = trends?.[status || "total"];
        return (
          <button key={label} type="button" className={v.stat} data-tone={tone} onClick={() => onSelect(status)}>
            <span className={v.disc}><span><Icon name={icon} size={24} /></span></span>
            <span className={v.statText}>
              <span>{label}</span>
              <strong>{formatNumber(status ? counts[status] : total)}</strong>
            </span>
            {trend && <span className={v.trend}><Icon name="arrowUp" size={12} />+{trend}%</span>}
          </button>
        );
      })}
    </section>
  );
}
