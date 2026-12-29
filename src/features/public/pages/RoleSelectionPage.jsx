import Glyph from "../components/Glyph";
import PublicPage from "../components/PublicPage";
import RoleCard from "../components/RoleCard";
import { ROLES } from "../data/roles";
import s from "../styles/RoleSelection.module.css";

export default function RoleSelectionPage() {
  return (
    <PublicPage>
      <main className={s.main}>
        <div className={s.intro}>
          <p className={s.welcome}><Glyph name="star" size={15} /> WELCOME TO SMART SERVE AI</p>
          <h1 id="choose-role">Choose Your <span>Experience</span></h1>
          <p>Select your role to get started with Smart Serve AI.</p>
          <span className={s.line} aria-hidden="true" />
        </div>
        <section className={s.cards} aria-labelledby="choose-role">
          {ROLES.map((role) => <RoleCard key={role.id} role={role} />)}
        </section>
      </main>
      <footer className={s.footer}>Intelligent Services. Trusted Professionals. Smarter Living.</footer>
    </PublicPage>
  );
}
