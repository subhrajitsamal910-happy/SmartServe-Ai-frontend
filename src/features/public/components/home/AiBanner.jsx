import chip from "../../../../assets/images/homepage/chip.svg";
import robot from "../../../../assets/images/homepage/robot.webp";
import Glyph from "../Glyph";
import s from "../../styles/HomePage.module.css";

const POINTS = ["Intelligent Service Recommendations.", "Smart Provider Matching.", "AI-Powered Assistance.", "Personalized User Experience."];

export default function AiBanner() {
  return (
    <section className={s.ai} aria-labelledby="power-of-ai">
      <span className={s.robot}><img src={robot} alt="" width="640" height="640" loading="lazy" /></span>
      <div>
        <h2 id="power-of-ai">Experience the Power of AI.</h2>
        <p>Smart solutions. Better matches. A seamless experience.</p>
      </div>
      <ul>
        {POINTS.map((point) => <li key={point}><span><Glyph name="check" size={10} stroke={4} /></span>{point}</li>)}
      </ul>
      <img src={chip} alt="" width="58" height="58" className={s.chip} />
    </section>
  );
}
