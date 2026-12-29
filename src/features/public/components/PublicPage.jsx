import { useLayoutEffect } from "react";
import { useNavigationType } from "react-router-dom";
import SiteBrand from "./SiteBrand";
import s from "../styles/PublicPage.module.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function Decorations() {
  return (
    <div className={s.decorations} aria-hidden="true">
      <span className={s.dots} />
      <span className={s.arc} />
      <svg className={s.waveLeft} viewBox="0 0 480 170" preserveAspectRatio="none">
        <path d="M0 40c90-20 130 60 230 74s170 26 250 56H0z" fill="#8f7bff" opacity=".2" />
        <path d="M0 84c80-8 150 26 220 48s110 26 170 38H0z" fill="#5b9dff" opacity=".24" />
      </svg>
      <svg className={s.waveRight} viewBox="0 0 480 170" preserveAspectRatio="none">
        <path d="M480 20c-80 0-120 70-220 88S80 140 0 170h480z" fill="#a46bff" opacity=".2" />
        <path d="M480 74c-90 0-150 40-220 58s-110 26-160 38h380z" fill="#6f7dff" opacity=".22" />
      </svg>
    </div>
  );
}

/** Background and logo shared by the pages that are open to everyone. */
export default function PublicPage({ children }) {
  const navigation = useNavigationType();

  useLayoutEffect(() => {
    if (navigation !== "POP") window.scrollTo(0, 0); // Back and Forward keep their own position
  }, [navigation]);

  return (
    <div className={s.page}>
      <Decorations />
      <header className={s.header}>
        <SiteBrand />
        <ThemeToggle />
      </header>
      {children}
    </div>
  );
}
