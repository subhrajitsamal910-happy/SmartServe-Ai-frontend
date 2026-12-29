import { Link } from "react-router-dom";
import trophy from "../../../../assets/images/provider/dashboard/trophy.svg";
import Icon from "../../../admin/components/Icon";
import { SERVICES_ROUTE } from "../../data/navigation";
import d from "../../styles/ProviderDashboard.module.css";

export default function GrowthBanner() {
  return (
    <section className={d.growing} aria-labelledby="keep-growing">
      <img src={trophy} alt="" width="140" height="130" />
      <div>
        <h2 id="keep-growing">Keep Growing!</h2>
        <p>You&apos;re doing great. Get more bookings and reach more customers.</p>
        <Link to={SERVICES_ROUTE}>Manage Services <Icon name="arrowRight" size={17} /></Link>
      </div>
    </section>
  );
}
