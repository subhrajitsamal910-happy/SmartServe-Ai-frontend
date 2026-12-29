import defaultAvatar from "../../../assets/images/admin-avatar.webp";
import { useDashboard } from "../hooks/useDashboard";

/** The current admin photo. `src` previews another image before it is saved. */
export default function AdminAvatar({ src, alt = "", className }) {
  const { photoUrl } = useDashboard();
  return <img src={src ?? photoUrl ?? defaultAvatar} alt={alt} className={className} width="374" height="374" />;
}
