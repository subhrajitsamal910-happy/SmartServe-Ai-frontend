import { useSearchParams } from "react-router-dom";
import AppreciationCard from "../components/AppreciationCard";
import EditProfileDialog from "../components/EditProfileDialog";
import ProfileBanner from "../components/ProfileBanner";
import ProfileIdentity from "../components/ProfileIdentity";
import ProfileInformation from "../components/ProfileInformation";
import ProfileMetrics from "../components/ProfileMetrics";
import ProfilePicture from "../components/ProfilePicture";
import QuickSummary from "../components/QuickSummary";
import SecuritySettings from "../components/SecuritySettings";
import p from "../styles/AdminProfile.module.css";

export default function AdminProfile() {
  // "/admin/profile?edit=1" opens the page in edit mode.
  const [params, setParams] = useSearchParams();
  const setEditing = (editing) => setParams(editing ? { edit: "1" } : {}, { replace: true });

  return (
    <div className={p.page}>
      <ProfileBanner />
      <div className={p.profileGrid}>
        <ProfileIdentity />
        <ProfileInformation onEdit={() => setEditing(true)} />
        <SecuritySettings />
        <ProfilePicture />
        <ProfileMetrics />
      </div>
      <div className={p.bottomRow}>
        <QuickSummary />
        <AppreciationCard />
      </div>
      {params.get("edit") === "1" && <EditProfileDialog onClose={() => setEditing(false)} />}
    </div>
  );
}
