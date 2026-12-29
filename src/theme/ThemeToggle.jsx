import { toggleTheme, useTheme } from "./theme";
import s from "./ThemeToggle.module.css";

const SUN = "M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 2.5V4M12 20v1.5M4.2 4.2l1.1 1.1M18.7 18.7l1.1 1.1M2.5 12H4M20 12h1.5M4.2 19.8l1.1-1.1M18.7 5.3l1.1-1.1";
const MOON = "M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z";

const Icon = ({ path, size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

/**
 * Switches between the light and the dark theme. `onDark` is for headers that are dark in both,
 * `labelled` shows the names of both themes.
 */
export default function ThemeToggle({ onDark = false, labelled = false, className = "" }) {
  const next = useTheme() === "dark" ? "light" : "dark";
  const props = { type: "button", "aria-label": `Switch to ${next} theme`, title: `Switch to ${next} theme`, onClick: toggleTheme };
  if (labelled) {
    return (
      <button {...props} className={`${s.labelled} ${className}`}>
        <span data-on={next === "dark" || undefined}><Icon path={SUN} size={16} /> Light</span>
        <span data-on={next === "light" || undefined}><Icon path={MOON} size={16} /> Dark</span>
      </button>
    );
  }
  return <button {...props} className={`${s.toggle} ${className}`} data-on-dark={onDark || undefined}><Icon path={next === "light" ? SUN : MOON} size={21} /></button>;
}
