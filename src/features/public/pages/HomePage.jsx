import { Link } from "react-router-dom";
import ThemeToggle from "../../../theme/ThemeToggle";
import Glyph from "../components/Glyph";
import AiBanner from "../components/home/AiBanner";
import Benefits from "../components/home/Benefits";
import GetStarted from "../components/home/GetStarted";
import Hero from "../components/home/Hero";
import HowItWorks from "../components/home/HowItWorks";
import PopularServices from "../components/home/PopularServices";
import SiteFooter from "../components/home/SiteFooter";
import SiteBrand from "../components/SiteBrand";
import useSectionScroll from "../hooks/useSectionScroll";
import s from "../styles/HomePage.module.css";

export default function HomePage() {
  useSectionScroll();
  return (
    <div className={s.page}>
      <div className={s.decorations} aria-hidden="true"><span className={s.sweep} /><span className={s.glow} /><span className={s.dots} /><span className={s.leftBall} /><span className={s.rightBall} /></div>
      <header className={s.header}>
        <SiteBrand />
        <div>
          <ThemeToggle labelled />
          <Link to="/choose-role" className={s.signUp}>Sign Up</Link>
          <Link to="/login" className={s.signIn}><Glyph name="user" size={17} /> Sign In <Glyph name="arrow" size={17} /></Link>
        </div>
      </header>
      <main className={s.main}>
        <Hero />
        <PopularServices />
        <HowItWorks />
        <Benefits />
        <AiBanner />
        <GetStarted />
      </main>
      <SiteFooter />
    </div>
  );
}
