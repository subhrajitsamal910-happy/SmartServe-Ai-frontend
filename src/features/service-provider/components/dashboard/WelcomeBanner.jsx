import worker from "../../../../assets/images/provider/dashboard/provider-wrench.webp";
import Icon from "../../../admin/components/Icon";
import ProviderAvatar from "../ProviderAvatar";
import d from "../../styles/ProviderDashboard.module.css";

export default function WelcomeBanner({ profile, verified }) {
  return (
    <section className={d.welcome}>
      <div className={d.portrait}>
        <ProviderAvatar profile={profile} className={d.photo} />
        {verified && <span className={d.verified} role="img" aria-label="Verified provider" title="Verified provider"><Icon name="check" size={17} /></span>}
      </div>
      <div className={d.greeting}>
        <h1>Welcome back, {profile.name}!</h1>
        <p>Grow your business with Smart Serve AI</p>
      </div>
      <img src={worker} alt="" width="350" height="420" className={d.worker} />
    </section>
  );
}
