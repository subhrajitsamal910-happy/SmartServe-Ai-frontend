import { useDashboard } from "../hooks/useDashboard";
import AdminAvatar from "./AdminAvatar";
import CardHeader from "./CardHeader";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

export default function ProfilePicture() {
  const { openPanel } = useDashboard();
  return (
    <section className={`${s.card} ${p.photo}`}>
      <CardHeader icon="camera" title="Profile Picture" />
      <div className={p.photoBody}>
        <AdminAvatar alt="Current profile picture" />
        <button type="button" className={s.secondaryButton} onClick={() => openPanel({ type: "photo" })}>
          <Icon name="upload" size={16} /> Change Photo
        </button>
      </div>
    </section>
  );
}
