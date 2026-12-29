import calendar from "../../../../assets/images/homepage/calendar.svg";
import done from "../../../../assets/images/homepage/done.svg";
import search from "../../../../assets/images/homepage/search.svg";
import Glyph from "../Glyph";
import s from "../../styles/HomePage.module.css";

const STEPS = [
  { icon: search, tint: "violet", title: "Discover Services", text: "Find the service you need." },
  { icon: calendar, tint: "violet", title: "Book Professionals", text: "Choose a trusted service provider." },
  { icon: done, tint: "green", title: "Get It Done", text: "Track your booking and complete payment." },
];

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works">
      <h2 id="how-it-works" className={s.ruled}>How Smart Serve AI Works</h2>
      <ol className={s.steps}>
        {STEPS.map(({ icon, tint, title, text }, index) => (
          <li key={title}>
            <span className={s.circle} data-tint={tint}><img src={icon} alt="" width="26" height="26" /></span>
            <div>
              <h3><span className={s.number} aria-hidden="true">{index + 1}</span>{title}</h3>
              <p>{text}</p>
            </div>
            {index < STEPS.length - 1 && <Glyph name="arrow" size={24} className={s.next} />}
          </li>
        ))}
      </ol>
    </section>
  );
}
