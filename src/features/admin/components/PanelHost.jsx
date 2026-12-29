import { lazy, Suspense } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { LogoutPanel, SettingsPanel } from "./AccountPanels";
import AddProviderModal from "./AddProviderModal";
import AddServiceModal from "./AddServiceModal";
import DashboardDetailsModal from "./DashboardDetailsModal";
import { ActivitiesPanel, CategoriesPanel, NotificationsPanel, RankingPanel } from "./ListPanels";
import PasswordDemoDialog from "./PasswordDemoDialog";
import PhotoDialog from "./PhotoDialog";
import RecordsPanel from "./RecordsPanel";
import ReportsModal from "./ReportsModal";
import Toasts from "./Toasts";
import TwoFactorDialog from "./TwoFactorDialog";

// Only the Reports page opens this one, so it loads on demand.
const ReportDetails = lazy(() => import("./ReportDetails"));

const PANELS = {
  records: RecordsPanel,
  record: DashboardDetailsModal,
  categories: CategoriesPanel,
  report: ReportDetails,
  reports: ReportsModal,
  activities: ActivitiesPanel,
  notifications: NotificationsPanel,
  ranking: RankingPanel,
  addProvider: AddProviderModal,
  addService: AddServiceModal,
  photo: PhotoDialog,
  password: PasswordDemoDialog,
  twoFactor: TwoFactorDialog,
  settings: SettingsPanel,
  logout: LogoutPanel,
};

/** Renders the open modal or drawer. Toasts move inside it to stay on top. */
export default function PanelHost() {
  const { panels } = useDashboard();
  const panel = panels.at(-1);
  if (!panel) return <Toasts />;
  const { type, ...props } = panel;
  const Panel = PANELS[type];
  return (
    <Suspense fallback={<Toasts />}>
      <Panel key={`${panels.length}-${JSON.stringify(panel)}`} {...props} />
    </Suspense>
  );
}
