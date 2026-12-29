import badge from "../../../assets/images/admin-badge.webp";
import laptop from "../../../assets/images/admin-laptop.png";
import plant from "../../../assets/images/purple-plant.png";
import { useDashboard } from "../hooks/useDashboard";
import { firstName } from "../utils/format";
import s from "../styles/AdminDashboard.module.css";

// Eight teeth around a ring; evenodd leaves the centre hole transparent.
function Gear({ className }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} fill="currentColor" aria-hidden="true">
      {[0, 45, 90, 135].map((angle) => (
        <path key={angle} transform={`rotate(${angle})`} d="M-9-48H9L12-30H-12ZM-9 48H9L12 30H-12Z" />
      ))}
      <path fillRule="evenodd" d="M0-36a36 36 0 1 0 0 72 36 36 0 0 0 0-72Zm0 21a15 15 0 1 1 0 30 15 15 0 0 1 0-30Z" />
    </svg>
  );
}

export default function WelcomeBanner() {
  const { data } = useDashboard();
  return (
    <section className={s.banner}>
      <img className={s.bannerBadge} src={badge} alt="" width="326" height="376" />
      <span className={s.bannerDivider} aria-hidden="true" />
      <div className={s.bannerCopy}>
        <h1>Welcome Back, {firstName(data.profile.name)}!</h1>
        <p>Manage the platform efficiently and ensure the best service for all users.</p>
      </div>
      <div className={s.bannerArt} aria-hidden="true">
        <Gear className={s.gearLarge} />
        <Gear className={s.gearSmall} />
        <img className={s.bannerPlant} src={plant} alt="" width="1122" height="1402" />
        <img className={s.bannerLaptop} src={laptop} alt="" width="1829" height="860" />
      </div>
    </section>
  );
}
