import chip from "../../../../assets/images/homepage/chip.svg";
import clock from "../../../../assets/images/homepage/clock.svg";
import lock from "../../../../assets/images/homepage/lock.svg";
import verified from "../../../../assets/images/homepage/verified.svg";
import s from "../../styles/HomePage.module.css";

const BENEFITS = [
  { icon: chip, tint: "violet", title: "AI-Powered Recommendations", text: "Get personalized service suggestions." },
  { icon: verified, tint: "blue", title: "Verified Service Providers", text: "Work with trusted professionals." },
  { icon: lock, tint: "blue", title: "Secure Online Payments", text: "Pay safely and securely." },
  { icon: clock, tint: "violet", title: "Real-Time Booking Tracking", text: "Stay updated always." },
];

export default function Benefits() {
  return (
    <section id="about" tabIndex={-1} className={s.benefits} aria-labelledby="why-choose">
      <div>
        <h2 id="why-choose">Why Choose Smart Serve AI?</h2>
        <p>A smarter way to find, book and manage home services.</p>
      </div>
      <ul>
        {BENEFITS.map(({ icon, tint, title, text }) => (
          <li key={title}>
            <span className={s.circle} data-tint={tint}><img src={icon} alt="" width="26" height="26" /></span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
