import bubble from "../../../assets/images/complaints/chat-bubble.webp";
import shield from "../../../assets/images/complaints/complaint-shield.webp";
import slogan from "../../../assets/images/complaints/complaint-slogan.webp";
import agent from "../../../assets/images/complaints/support-agent.webp";
import c from "../styles/AdminComplaints.module.css";
import p from "../styles/AdminProfile.module.css";

export default function ComplaintBanner() {
  return (
    <section className={p.banner}>
      <img className={p.shield} src={shield} alt="" width="248" height="286" />
      <span className={p.bannerDivider} aria-hidden="true" />
      <div className={p.bannerCopy}>
        <h1>Complaint Management</h1>
        <p>Handle customer and provider complaints efficiently</p>
      </div>
      <img className={p.slogan} src={slogan} alt="Better Service, Happier Customers!" width="600" height="231" />
      <div className={c.agent} aria-hidden="true">
        <img src={agent} alt="" width="436" height="436" />
        <span className={c.bubble}>
          <img src={bubble} alt="" width="220" height="113" />
        </span>
      </div>
    </section>
  );
}
