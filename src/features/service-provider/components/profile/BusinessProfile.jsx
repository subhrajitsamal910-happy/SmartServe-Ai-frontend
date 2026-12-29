import { useState } from "react";
import plumbing from "../../../../assets/images/provider/my-profile/plumbing-banner.webp";
import Icon from "../../../admin/components/Icon";
import useStoredImage from "../../hooks/useStoredImage";
import ProfileImagePicker from "./ProfileImagePicker";
import p from "../../styles/ProviderLayout.module.css";
import f from "../../styles/ProviderProfile.module.css";

const BANNERS = { plumbing };

export default function BusinessProfile({ profile }) {
  const upload = useStoredImage(profile.bannerId);
  const [failed, setFailed] = useState("");
  const src = profile.bannerId ? upload : BANNERS[profile.bannerKey];
  return (
    <section className={`${f.card} ${f.business}`} aria-labelledby="business-profile">
      <header>
        <Icon name="store" size={22} />
        <h2 id="business-profile">Business Profile</h2>
        <span className={f.active} data-active={profile.businessActive || undefined}>{profile.businessActive ? "Active" : "Inactive"}</span>
      </header>
      <div className={f.businessBody}>
        {src && src !== failed ? (
          <img src={src} alt="" width="960" height="720" onError={() => setFailed(src)} />
        ) : (
          <span className={`${f.noBanner} ${p.placeholder}`} aria-hidden="true"><Icon name="image" size={34} /></span>
        )}
        <div>
          <h3>{profile.businessType || profile.businessName}</h3>
          {profile.businessDescription && <p>{profile.businessDescription}</p>}
          <ProfileImagePicker kind="banner" className={f.banner} label="Change Banner"><Icon name="image" size={18} /> Change Banner</ProfileImagePicker>
        </div>
      </div>
    </section>
  );
}
