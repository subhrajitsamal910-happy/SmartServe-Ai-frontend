import { Link } from "react-router-dom";
import { placeArtwork } from "../utils/artwork";
import Glyph from "./Glyph";
import s from "../styles/RoleSelection.module.css";

/** One role. The link covers the whole card, so the card and its button do exactly the same. */
export default function RoleCard({ role }) {
  return (
    <article className={s.card} data-role={role.id}>
      <div className={s.artwork}>
        {role.artwork.map((picture) => (
          <img key={picture.src} src={picture.src} alt="" width="1254" height="1254" draggable="false" style={placeArtwork(picture)} />
        ))}
      </div>
      <h2><span className={s.tile}><Glyph name={role.icon} size={21} /></span>{role.title}</h2>
      <p>{role.description}</p>
      <ul>
        {role.features.map((feature) => (
          <li key={feature}><span className={s.tick}><Glyph name="check" size={11} stroke={3.6} /></span>{feature}</li>
        ))}
      </ul>
      <Link to={role.to} className={s.action} aria-label={role.actionLabel}>
        <span>{role.action}</span>
        <Glyph name="chevron" size={18} stroke={2.6} />
      </Link>
    </article>
  );
}
