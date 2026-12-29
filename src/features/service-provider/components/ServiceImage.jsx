import { useState } from "react";
import Icon from "../../admin/components/Icon";
import useServiceImage from "../hooks/useServiceImage";
import p from "../styles/ProviderLayout.module.css";

/** A service's picture, or a neutral placeholder. The name always stands next to it. */
export default function ServiceImage({ service, className }) {
  const src = useServiceImage(service);
  const [failed, setFailed] = useState("");
  if (!src || src === failed) return <span className={`${className} ${p.placeholder}`} aria-hidden="true"><Icon name="wrench" size={24} /></span>;
  return <img src={src} alt="" width="120" height="80" className={className} onError={() => setFailed(src)} />;
}

export function Rating({ service }) {
  if (service.rating === null) return <span className={p.rating}><Icon name="star" size={15} /> New</span>;
  return (
    <span className={p.rating}>
      <Icon name="star" size={15} /><span className={p.srOnly}>Rated</span> {service.rating.toFixed(1)} ({service.reviews} reviews)
    </span>
  );
}
