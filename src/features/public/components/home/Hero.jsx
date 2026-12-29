import customer from "../../../../assets/images/homepage/customer.webp";
import professional from "../../../../assets/images/homepage/professional.webp";
import { FLOATING_ICONS } from "../../data/categories";
import { placeArtwork } from "../../utils/artwork";
import s from "../../styles/HomePage.module.css";

const STAGE = { width: 440, height: 200 };
const PEOPLE = [
  { src: professional, x: 0.65, height: 190, visible: [0.1882, 0.8501, 0.0359, 0.9585] },
  { src: customer, x: 0.35, height: 160, visible: [0.1029, 0.8341, 0.0518, 0.9426] },
];

export default function Hero() {
  return (
    <section className={s.hero}>
      <div>
        <h1>Your Everyday Services, <br />Made <em>Smarter</em> with <em>AI.</em></h1>
        <p>Discover trusted professionals, book services effortlessly, and manage everything from one intelligent platform.</p>
      </div>
      <div className={s.stage} aria-hidden="true">
        {FLOATING_ICONS.map(({ icon, x, y }) => (
          <span key={icon} className={s.floating} style={{ left: `${x}%`, top: `${y}%` }}><img src={icon} alt="" width="28" height="28" /></span>
        ))}
        {PEOPLE.map((person) => (
          <img key={person.src} src={person.src} alt="" width="640" height="640" fetchPriority="high" draggable="false" className={s.person} style={placeArtwork({ ...person, standing: true, panel: STAGE })} />
        ))}
      </div>
    </section>
  );
}
