import { Link } from "react-router-dom";
import { CONTACT, QUICK_LINKS } from "../../data/contact";
import Glyph from "../Glyph";
import SiteBrand from "../SiteBrand";
import s from "../../styles/HomePage.module.css";

const NETWORKS = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn" };
const unbroken = (text) => text.replaceAll(" ", "\u00a0");
const External = (props) => <a target="_blank" rel="noopener noreferrer" {...props} />;

function Group({ icon, title, children }) {
  return (
    <section>
      <h2>{icon && <Glyph name={icon} size={15} />} {title}</h2>
      {children || <p>{unbroken("Coming soon")}</p>}
    </section>
  );
}

export default function SiteFooter() {
  const { office, phones, emails, hours, social } = CONTACT;
  const profiles = Object.keys(NETWORKS).filter((network) => social[network]);
  return (
    <footer id="contact" tabIndex={-1} className={s.footer} aria-label="Contact and links">
      <div>
        <SiteBrand white />
        <Group icon="pin" title="Our Head Office">
          {office && (
            <>
              <p>{office.name}</p>
              <External href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}`}>{office.address}</External>
            </>
          )}
        </Group>
        <Group icon="phone" title="Contact Numbers">
          {phones?.map(({ label, number }) => <a key={number} href={`tel:${number.replace(/[^+\d]/g, "")}`}>{label && `${label}: `}{unbroken(number)}</a>)}
        </Group>
        <Group icon="mail" title="Email Us">
          {emails?.map((email) => <a key={email} href={`mailto:${email}`}>{email}</a>)}
        </Group>
        <Group icon="clock" title="Working Hours">
          {hours?.map((line) => <p key={line}>{line}</p>)}
        </Group>
        <Group icon="link" title="Quick Links">
          <ul>{QUICK_LINKS.map(({ label, to }) => <li key={label}><Link to={to}>{label}</Link></li>)}</ul>
        </Group>
        <Group title="Follow Us">
          {profiles.length > 0 && (
            <ul className={s.social}>
              {profiles.map((network) => (
                <li key={network}><External href={social[network]} aria-label={`${NETWORKS[network]} (opens in a new tab)`}><Glyph name={network} size={18} /></External></li>
              ))}
            </ul>
          )}
        </Group>
      </div>
    </footer>
  );
}
