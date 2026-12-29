import laptop from "../../../assets/images/admin-laptop.png";
import plant from "../../../assets/images/purple-plant.png";
import shield from "../../../assets/images/profile-shield.png";
import slogan from "../../../assets/images/profile-slogan.png";
import p from "../styles/AdminProfile.module.css";

export default function ProfileBanner() {
  return (
    <section className={p.banner}>
      <img className={p.shield} src={shield} alt="" width="1168" height="1347" />
      <span className={p.bannerDivider} aria-hidden="true" />
      <div className={p.bannerCopy}>
        <h1>Admin Profile</h1>
        <p>Manage your account information and preferences</p>
      </div>
      <img className={p.slogan} src={slogan} alt="Admin Power for a Better Platform!" width="2022" height="778" />
      {/* The laptop image is empty on its right side; the plant stands there. */}
      <div className={p.bannerArt} aria-hidden="true">
        <img className={p.laptop} src={laptop} alt="" width="1829" height="860" />
        <img className={p.plant} src={plant} alt="" width="1122" height="1402" />
      </div>
    </section>
  );
}
