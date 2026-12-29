import p from "../styles/ProviderLayout.module.css";

/** Heading and white panel of the simpler provider pages. */
export default function PanelPage({ title, text, action, children }) {
  return (
    <section className={p.panelPage}>
      <header>
        <div><h1>{title}</h1><p>{text}</p></div>
        {action}
      </header>
      <div className={p.panel}>{children}</div>
    </section>
  );
}
