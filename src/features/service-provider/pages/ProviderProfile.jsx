import { useState } from "react";
import BusinessProfile from "../components/profile/BusinessProfile";
import EditProfileDialog from "../components/profile/EditProfileDialog";
import ProfileDetails from "../components/profile/ProfileDetails";
import ProfileOverview from "../components/profile/ProfileOverview";
import ServiceCategories from "../components/profile/ServiceCategories";
import useProviderProfile from "../hooks/useProviderProfile";
import p from "../styles/ProviderLayout.module.css";
import f from "../styles/ProviderProfile.module.css";

export default function ProviderProfile() {
  const { profile, services, verification, totals } = useProviderProfile();
  const [editing, setEditing] = useState(false);
  return (
    <div className={f.page}>
      <ProfileOverview profile={profile} verification={verification} totals={totals} />
      <div className={f.columns}>
        <ProfileDetails profile={profile} onEdit={() => setEditing(true)} />
        <div className={f.side}>
          <BusinessProfile profile={profile} />
          <ServiceCategories profile={profile} services={services} verification={verification} />
        </div>
      </div>
      <p className={`${p.muted} ${f.demo}`}>Demo data, saved only in this browser</p>
      {editing && <EditProfileDialog profile={profile} onClose={() => setEditing(false)} />}
    </div>
  );
}
