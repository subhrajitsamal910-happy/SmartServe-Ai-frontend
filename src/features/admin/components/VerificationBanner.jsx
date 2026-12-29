import banner from "../../../assets/images/verification/verification-banner.webp";
import Icon from "./Icon";
import v from "../styles/AdminProviderVerification.module.css";

/** Solid shield with a check mark, used by the banner and the trust card. */
export function Shield({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 72" aria-hidden="true" focusable="false">
      <path d="M32 2 60 12v22c0 17-11 29-28 36C15 63 4 51 4 34V12L32 2Z" fill="#c9b3ff" />
      <path d="M32 7 55 15.5V34c0 14-9 24.5-23 30.5C18 58.5 9 48 9 34V15.5L32 7Z" fill="#5726d4" />
      <path d="M32 7v57.5C18 58.5 9 48 9 34V15.5L32 7Z" fill="#6b38f4" />
      <path d="m21 35 8 8 15-16" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function VerificationBanner() {
  return (
    <section className={v.hero}>
      <Shield className={v.heroShield} />
      <div className={v.heroCopy}>
        <h1>Provider Verification</h1>
        <p>Review and verify service provider documents</p>
      </div>
      <p className={v.slogan}>
        Build a Trusted
        <br />
        Service Community!
      </p>
      <img src={banner} alt="" width="1619" height="972" />
    </section>
  );
}

const STEPS = [
  ["document", "Submit Documents"],
  ["search", "Review Details"],
  ["shield", "Verify Provider"],
  ["checkCircle", "Update Status"],
];

/** The three information panels below the table. */
export function VerificationInfo({ requirements, onViewVerified }) {
  return (
    <div className={v.info}>
      <section className={v.panel}>
        <h2><Icon name="info" size={18} /> Verification Process</h2>
        <ol className={v.steps}>
          {STEPS.map(([icon, label]) => (
            <li key={label}>
              <span><Icon name={icon} size={24} /></span>
              {label}
            </li>
          ))}
        </ol>
      </section>
      <section className={v.panel}>
        <h2>Document Types Required</h2>
        <ul className={v.required}>
          {requirements.map((label) => (
            <li key={label}><Icon name="checkCircle" size={17} /> {label}</li>
          ))}
        </ul>
      </section>
      <section className={`${v.panel} ${v.trust}`}>
        <Shield className={v.trustShield} />
        <div>
          <h2>A Verified Provider Builds Trust!</h2>
          <button type="button" onClick={onViewVerified}>View All Verified <Icon name="arrowRight" size={16} /></button>
        </div>
      </section>
    </div>
  );
}
