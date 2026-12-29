import { formatNumber } from "../utils/format";
import { formatShare } from "../utils/reportMetrics";
import GrowthPill from "./GrowthPill";
import Icon from "./Icon";
import r from "../styles/AdminReports.module.css";

const ICONS = {
  Plumbing: "droplet",
  Cleaning: "home",
  "Home Cleaning": "home",
  Electrical: "bolt",
  "Car Services": "car",
  "Pet Care": "paw",
  Painting: "edit",
  "Computer Repair": "settings",
};

/** Ranked services. Bars are relative to `max`, the count of the busiest service. */
export default function ReportServiceRows({ services, max, showShare, onSelect }) {
  if (services.length === 0) return <p className={r.empty}>No matching services.</p>;
  return (
    <ul className={r.services}>
      {services.map((service) => (
        <li key={service.id}>
          <button type="button" onClick={() => onSelect(service)}>
            <span className={r.rank}><span className={r.srOnly}>Rank </span>{service.rank}</span>
            <span className={r.serviceIcon}><Icon name={ICONS[service.category] ?? "wrench"} size={18} /></span>
            <span className={r.serviceMain}>
              <span>
                <strong>{service.name}</strong>
                <span>{formatNumber(service.bookings)} bookings{showShare && ` · ${formatShare(service.share)}`}</span>
              </span>
              <span className={r.bar} aria-hidden="true"><span style={{ width: `${max ? (100 * service.bookings) / max : 0}%` }} /></span>
            </span>
            <GrowthPill change={service.growth} basis="illustrative example growth" />
          </button>
        </li>
      ))}
    </ul>
  );
}
