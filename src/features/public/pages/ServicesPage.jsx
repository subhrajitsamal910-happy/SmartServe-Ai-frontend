import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import acRepair from "../../../assets/images/service-categories/ac-repair.webp";
import carServices from "../../../assets/images/service-categories/car-services.webp";
import catering from "../../../assets/images/service-categories/catering.webp";
import electrical from "../../../assets/images/service-categories/electrical.webp";
import homeCleaning from "../../../assets/images/service-categories/home-cleaning.webp";
import painting from "../../../assets/images/service-categories/painting.webp";
import petCare from "../../../assets/images/service-categories/pet-care.webp";
import plumbing from "../../../assets/images/service-categories/plumbing.webp";
import Glyph from "../components/Glyph";
import PublicPage from "../components/PublicPage";
import { SAMPLE_SERVICES } from "../data/sampleServices";
import { findServices, toSlug } from "../utils/catalogue";
import s from "../styles/PublicPage.module.css";

const IMAGES = { "ac-repair": acRepair, plumbing, electrical, painting, catering, "home-cleaning": homeCleaning, "car-services": carServices, "pet-care": petCare };
const CATEGORIES = SAMPLE_SERVICES.map((service) => service.category);
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Public service catalogue. The filters live in the address, so links and Back keep them. */
export default function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("search") ?? "";
  const category = CATEGORIES.find((name) => toSlug(name) === toSlug(params.get("category"))) ?? "";
  const found = findServices(SAMPLE_SERVICES, { query, category });

  // The field keeps its own text, so that fast typing never waits for the address. Typing replaces
  // the address; every other change (Back, Clear filters) has to update the field.
  const field = useRef(null);
  const { key } = useLocation();
  const navigation = useNavigationType();
  useEffect(() => {
    if (navigation !== "REPLACE") field.current.value = query;
  }, [key, navigation, query]);

  // Every category is a step for Back; typing a search is not.
  const filter = (name, value, options) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, options);

  return (
    <PublicPage>
      <main className={s.catalogue}>
        <Link to="/" className={s.back}><Glyph name="back" size={17} /> Back to home</Link>
        <h1>Explore Services</h1>
        <p className={s.sample}><strong>Sample catalogue.</strong> Services and prices are examples, and online booking is not connected yet.</p>

        <div className={s.filters} role="search">
          <label className={s.searchBox}>
            <Glyph name="search" size={19} />
            <input ref={field} type="search" defaultValue={query} placeholder="Search services" aria-label="Search services" onChange={(event) => filter("search", event.target.value, { replace: true })} />
          </label>
          <select value={category} aria-label="Category" onChange={(event) => filter("category", toSlug(event.target.value))}>
            <option value="">All categories</option>
            {CATEGORIES.map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>
        <p role="status" className={s.count}>{found.length === 1 ? "1 service" : `${found.length} services`}</p>

        {found.length === 0 ? (
          <div className={s.empty}>
            <h2>No services found</h2>
            <p>Try another word or category.</p>
            <button type="button" className={s.secondary} onClick={() => setParams({})}>Clear filters</button>
          </div>
        ) : (
          <ul className={s.services}>
            {found.map((service) => (
              <li key={service.id}>
                {service.image ? <img src={IMAGES[service.image]} alt="" loading="lazy" /> : <span className={s.noImage} aria-hidden="true"><Glyph name="briefcase" size={34} /></span>}
                <div>
                  <h2>{service.name}</h2>
                  <p>{service.description}</p>
                  <p><strong>From {rupees.format(service.price)}</strong> · about {service.duration}</p>
                  <details>
                    <summary aria-label={`What ${service.name} includes`}>What is included</summary>
                    <ul>{service.includes.map((item) => <li key={item}>{item}</li>)}</ul>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </PublicPage>
  );
}
