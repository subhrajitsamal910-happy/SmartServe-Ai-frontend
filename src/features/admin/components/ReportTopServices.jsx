import { useDashboard } from "../hooks/useDashboard";
import { formatPeriod } from "../utils/reportMetrics";
import ReportCard from "./ReportCard";
import ReportServiceRows from "./ReportServiceRows";

export default function ReportTopServices({ report }) {
  const { openPanel } = useDashboard();
  return (
    <ReportCard
      id="report-services"
      icon="trophy"
      title="Top Performing Services"
      caption={formatPeriod(report.from, report.to)}
      action={{ label: "View All", onClick: () => openPanel({ type: "report", view: "services" }) }}
    >
      <ReportServiceRows
        services={report.services.slice(0, 3)}
        max={report.services[0]?.bookings}
        onSelect={(service) => openPanel({ type: "report", view: "service", id: service.id })}
      />
    </ReportCard>
  );
}
