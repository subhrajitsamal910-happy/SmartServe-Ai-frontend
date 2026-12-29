import { Link } from "react-router-dom";
import Icon from "../../../admin/components/Icon";
import { BOOKINGS_ROUTE, EARNINGS_ROUTE, REVIEWS_ROUTE } from "../../data/navigation";
import { formatMoney } from "../../utils/providerSchedule";
import ProviderAvatar from "../ProviderAvatar";
import ProfileImagePicker from "./ProfileImagePicker";
import f from "../../styles/ProviderProfile.module.css";

const Rosette = () => (
  <svg className={f.rosette} viewBox="0 0 24 24" width="26" height="26" role="img" aria-label="Verified">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" transform="rotate(45 12 12)" />
    <path d="m7.8 12.3 2.9 2.9 5.6-5.9" />
  </svg>
);

const FiveStars = () => [1, 2, 3, 4, 5].map((star) => <Icon key={star} name="star" size={20} />);

function Rating({ average, reviews }) {
  if (average === null) return <p className={f.rating}>No reviews yet</p>;
  return (
    <Link to={REVIEWS_ROUTE} className={f.rating} aria-label={`Rated ${average.toFixed(1)} out of 5 from ${reviews} reviews`}>
      <span className={f.stars} aria-hidden="true">
        <FiveStars />
        <span style={{ width: `${(average / 5) * 100}%` }}><FiveStars /></span>
      </span>
      <strong>{average.toFixed(1)}</strong> ({reviews} reviews)
    </Link>
  );
}

export default function ProfileOverview({ profile, verification, totals }) {
  const metrics = [
    { icon: "calendar", value: totals.bookings, label: "Total Bookings", to: BOOKINGS_ROUTE },
    { icon: "rupee", value: formatMoney(totals.earnings), label: "Total Earnings", to: EARNINGS_ROUTE },
    { icon: "star", value: totals.average?.toFixed(1) ?? "—", label: totals.average === null ? "No reviews yet" : "Rating", to: REVIEWS_ROUTE },
  ];
  return (
    <section className={f.overview} aria-label="Profile overview">
      <div className={f.portrait}>
        <ProviderAvatar profile={profile} className={f.photo} />
        <ProfileImagePicker kind="avatar" className={f.camera} label="Change profile photo"><Icon name="camera" size={20} /></ProfileImagePicker>
      </div>
      <div className={f.identity}>
        <h1>{profile.name} {verification.verified && <Rosette />}</h1>
        <span className={f.verified} data-verified={verification.verified || undefined}>
          <Icon name={verification.verified ? "shieldCheck" : "info"} size={17} /> {verification.label}
        </span>
        <Rating average={totals.average} reviews={totals.reviews} />
        {profile.tagline && <p className={f.tagline}>{profile.tagline}</p>}
      </div>
      <ul className={f.metrics}>
        {metrics.map(({ icon, value, label, to }) => (
          <li key={to}><Link to={to}><Icon name={icon} size={27} /><strong>{value}</strong><span>{label}</span></Link></li>
        ))}
      </ul>
    </section>
  );
}
