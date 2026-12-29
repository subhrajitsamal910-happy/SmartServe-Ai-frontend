import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Scrolls to the section named in the address (#about), or to the top. Back and Forward keep their position. */
export default function useSectionScroll() {
  const { hash, key } = useLocation();
  const navigation = useNavigationType();
  const opened = useRef(false);

  useEffect(() => {
    const first = !opened.current;
    opened.current = true;
    if (navigation === "POP" && !(first && hash)) return;
    const section = hash && document.getElementById(hash.slice(1));
    const smooth = !first && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = smooth ? "smooth" : "auto";
    if (section) {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ behavior });
    } else window.scrollTo({ top: 0, behavior });
  }, [hash, key, navigation]);
}
