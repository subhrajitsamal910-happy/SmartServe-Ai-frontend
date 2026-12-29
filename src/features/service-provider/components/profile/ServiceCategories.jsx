import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../../admin/components/Icon";
import { serviceLink } from "../../data/navigation";
import { plural } from "../../utils/providerSchedule";
import Modal from "../Modal";
import p from "../../styles/ProviderLayout.module.css";
import f from "../../styles/ProviderProfile.module.css";

const TILES = [
  { category: "Plumbing", icon: "faucet" },
  { category: "Cleaning", label: "Home Cleaning", icon: "home" },
  { category: "Electrical", icon: "bolt" },
  { category: "Car Services", icon: "car" },
  { category: "Pet Care", icon: "pawPrint" },
];

/** The five main categories, then any other category in which the provider has a service. */
function tilesFor(services) {
  const others = [...new Set(services.map((service) => service.category))].filter((name) => !TILES.some((tile) => tile.category === name));
  return [...TILES, ...others.map((category) => ({ category, icon: "wrench" }))];
}

function VerificationDialog({ profile, verification, onClose }) {
  return (
    <Modal title="Verification status" icon="shield" onClose={onClose} footer={<button type="button" className={p.secondary} onClick={onClose}>Close</button>}>
      <h3>{verification.title}</h3>
      <p>{verification.text}</p>
      <dl className={p.facts}>
        <div><dt>Verification</dt><dd>{verification.label}</dd></div>
        <div><dt>Business</dt><dd>{profile.businessActive ? "Active" : "Inactive"}</dd></div>
      </dl>
      <p className={p.muted}>Smart Serve AI decides on verification after checking your documents, so it cannot be changed here. The documents themselves are not shown in your profile.</p>
    </Modal>
  );
}

export default function ServiceCategories({ profile, services, verification }) {
  const [open, setOpen] = useState(false);
  return (
    <section className={`${f.card} ${f.categories}`} aria-labelledby="service-categories">
      <header><Icon name="briefcase" size={22} /><h2 id="service-categories">Service Categories</h2></header>
      <ul>
        {tilesFor(services).map(({ category, label = category, icon }) => {
          const count = services.filter((service) => service.category === category).length;
          return (
            <li key={category}>
              <Link to={serviceLink({ category })} title={plural(count, "service")}>
                <Icon name={icon} size={27} /> <span>{label}</span><span className={p.srOnly}>, {plural(count, "service")}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" className={f.verification} data-ready={verification.ready || undefined} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span className={f.shield} aria-hidden="true">
          <Icon name="shield" size={38} />
          <i><Icon name={verification.ready ? "check" : "info"} size={12} /></i>
        </span>
        <span><strong>{verification.title}</strong><small>{verification.text}</small></span>
      </button>
      {open && <VerificationDialog profile={profile} verification={verification} onClose={() => setOpen(false)} />}
    </section>
  );
}
