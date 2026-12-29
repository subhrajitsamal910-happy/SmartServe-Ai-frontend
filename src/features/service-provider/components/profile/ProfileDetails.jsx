import Icon from "../../../admin/components/Icon";
import { maskMobile } from "../../utils/profile";
import f from "../../styles/ProviderProfile.module.css";

function Section({ title, icon, rows, action }) {
  return (
    <section>
      <header><Icon name={icon} size={22} /><h2>{title}</h2>{action}</header>
      <dl>
        {rows.map(([rowIcon, label, value]) => (
          <div key={label}><dt><Icon name={rowIcon} size={17} /> {label}</dt><dd>{value || <span className={f.missing}>Not added</span>}</dd></div>
        ))}
      </dl>
    </section>
  );
}

export default function ProfileDetails({ profile, onEdit }) {
  return (
    <div className={`${f.card} ${f.details}`}>
      <Section
        title="Personal Information"
        icon="user"
        action={<button type="button" className={f.edit} aria-label="Edit profile" onClick={onEdit}><Icon name="edit" size={16} /> Edit</button>}
        rows={[
          ["user", "Full Name", profile.name],
          ["mail", "Email Address", profile.email],
          ["phone", "Mobile Number", maskMobile(profile.mobile)],
        ]}
      />
      <Section
        title="Business Details"
        icon="briefcase"
        rows={[
          ["store", "Business Name", profile.businessName],
          ["wrench", "Business Type", profile.businessType && <span className={f.type}>{profile.businessType}</span>],
          ["document", "GST Number", profile.gstMasked],
        ]}
      />
      <Section
        title="Address Details"
        icon="pin"
        rows={[
          ["pin", "Address", profile.address],
          ["home", "City", profile.city],
          ["grid", "State", [profile.state, profile.pinCode].filter(Boolean).join(" - ")],
        ]}
      />
    </div>
  );
}
