import { Link } from "react-router-dom";
import Glyph from "../Glyph";
import s from "../../styles/HomePage.module.css";

export default function GetStarted() {
  return (
    <section className={s.cta} aria-labelledby="get-started">
      <div>
        <h2 id="get-started">Ready to Make Your Life Easier?</h2>
        <p>Join Smart Serve AI today and experience the difference!</p>
      </div>
      <Link to="/choose-role">Get Started Today <Glyph name="arrow" size={18} stroke={2.4} /></Link>
    </section>
  );
}
