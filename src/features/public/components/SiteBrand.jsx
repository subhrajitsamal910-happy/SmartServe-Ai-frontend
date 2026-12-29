import { Link } from "react-router-dom";
import logo from "../../../assets/images/provider/active-services/smart-serve-logo.webp";
import s from "../styles/SiteBrand.module.css";

/** Logo that links to the home page. `white` is for dark backgrounds. */
export default function SiteBrand({ white = false }) {
  return (
    <Link to="/" className={s.brand} data-white={white || undefined} aria-label="Smart Serve AI, home">
      <img src={logo} alt="" width="55" height="48" />
      <span><strong>Smart Serve AI</strong><small>Connect • Hire • Grow</small></span>
    </Link>
  );
}
