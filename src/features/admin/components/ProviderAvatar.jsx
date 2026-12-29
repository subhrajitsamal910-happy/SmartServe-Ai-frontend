import { useState } from "react";
import amit from "../../../assets/images/providers/provider-amit.webp";
import priya from "../../../assets/images/providers/provider-priya.webp";
import rahul from "../../../assets/images/providers/provider-rahul.webp";
import rohit from "../../../assets/images/providers/provider-rohit.webp";
import sneha from "../../../assets/images/providers/provider-sneha.webp";
import rohitMehta from "../../../assets/images/verification/rohit-mehta.webp";
import c from "../styles/AdminProviders.module.css";

const PORTRAITS = { amit, priya, rahul, rohit, rohitMehta, sneha };

/** The provider's photo, or initials when there is none or it does not load. */
export default function ProviderAvatar({ provider }) {
  const src = provider.photoUrl ?? PORTRAITS[provider.portrait];
  const [brokenSrc, setBrokenSrc] = useState(null);
  if (src && src !== brokenSrc) {
    return <img className={c.avatar} src={src} alt="" width="192" height="192" onError={() => setBrokenSrc(src)} />;
  }
  const initials = provider.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("");
  return <span className={c.avatar} aria-hidden="true">{initials}</span>;
}
