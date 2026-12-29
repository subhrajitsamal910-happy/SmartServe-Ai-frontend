import { useState } from "react";
import portrait from "../../../assets/images/provider/my-profile/rohit-profile.webp";
import useStoredImage from "../hooks/useStoredImage";
import p from "../styles/ProviderLayout.module.css";

const PORTRAITS = { rohit: portrait };

/** The provider's uploaded or demo picture, or initials. The name is always shown next to it. */
export default function ProviderAvatar({ profile, className = p.avatar }) {
  const upload = useStoredImage(profile.avatarId);
  const [failed, setFailed] = useState("");
  const src = profile.avatarId ? upload : PORTRAITS[profile.portrait];
  if (src && src !== failed) return <img src={src} alt="" width="46" height="46" className={className} onError={() => setFailed(src)} />;
  const initials = profile.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  return <span className={className} aria-hidden="true">{initials}</span>;
}
