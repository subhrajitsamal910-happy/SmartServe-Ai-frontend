import monitor from "../../../assets/images/reports/reports-monitor.webp";
import plant from "../../../assets/images/reports/reports-plant.webp";
import r from "../styles/AdminReports.module.css";

export default function ReportBanner() {
  return (
    <section className={r.banner}>
      <svg className={r.bannerIcon} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M8 40h9v16H8zM22 33h9v23h-9zM36 27h9v29h-9zM50 19h9v37h-9z" fill="currentColor" />
        <path d="m7 28 15-10 9 5L50 7M39 6l12-1-2 12" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={r.bannerDivider} aria-hidden="true" />
      <div className={r.bannerCopy}>
        <h1>Reports &amp; Analytics</h1>
        <p>Track performance and get insights</p>
      </div>
      <p className={r.slogan}>Smarter Insights,<br />Better Decisions!</p>
      <div className={r.bannerArt}>
        <img className={r.monitor} src={monitor} alt="" width="1374" height="1145" />
        <img className={r.plant} src={plant} alt="" width="887" height="1774" />
      </div>
    </section>
  );
}
