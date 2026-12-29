import { Link } from "react-router-dom";
import { POPULAR_CATEGORIES } from "../../data/categories";
import s from "../../styles/HomePage.module.css";

export default function PopularServices() {
  return (
    <section id="services" tabIndex={-1} aria-labelledby="popular-services">
      <h2 id="popular-services" className={s.ruled}>Popular Services</h2>
      <ul className={s.services}>
        {POPULAR_CATEGORIES.map(({ label, icon, tint, to }) => (
          <li key={label}>
            <Link to={to}><span className={s.circle} data-tint={tint}><img src={icon} alt="" width="26" height="26" /></span>{label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
