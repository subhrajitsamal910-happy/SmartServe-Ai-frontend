import handshake from "../../../assets/images/profile-handshake.png";
import Icon from "./Icon";
import p from "../styles/AdminProfile.module.css";

export default function AppreciationCard() {
  return (
    <section className={p.thanks}>
      <div>
        <Icon name="star" size={26} />
        <h2>Thank you for being a part of Smart Serve AI!</h2>
        <p>Together, we build a smarter and more helpful service community.</p>
      </div>
      <img src={handshake} alt="" width="1254" height="1254" />
    </section>
  );
}
