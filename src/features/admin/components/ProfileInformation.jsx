import { useDashboard } from "../hooks/useDashboard";
import { formatMobile } from "../utils/format";
import CardHeader from "./CardHeader";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

const Detail = ({ icon, label, children }) => (
  <div className={p.detail}>
    <Icon name={icon} size={18} />
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

export default function ProfileInformation({ onEdit }) {
  const { data } = useDashboard();
  const { name, email, mobile, role, address, bio } = data.profile;
  return (
    <section className={`${s.card} ${p.info}`}>
      <CardHeader icon="user" title="Personal Information">
        <button type="button" className={`${s.primaryButton} ${p.compactButton}`} onClick={onEdit}>
          <Icon name="edit" size={15} /> Edit Profile
        </button>
      </CardHeader>
      <div className={p.infoColumns}>
        <dl>
          <Detail icon="user" label="Full Name">{name}</Detail>
          <Detail icon="mail" label="Email Address">{email}</Detail>
          <Detail icon="phone" label="Phone Number">{formatMobile(mobile)}</Detail>
          <Detail icon="shield" label="Role">{role}</Detail>
        </dl>
        <dl>
          <Detail icon="pin" label="Address">{address}</Detail>
          <Detail icon="document" label="Bio">{bio}</Detail>
        </dl>
      </div>
    </section>
  );
}
