import PanelPage from "../components/PanelPage";
import { Rating } from "../components/ServiceImage";
import { useProviderSchedule } from "../hooks/useProviderSchedule";
import { averageRating } from "../utils/earningsMetrics";
import p from "../styles/ProviderLayout.module.css";

export default function ProviderReviews() {
  const { services } = useProviderSchedule();
  const { reviews, average } = averageRating(services);
  return (
    <PanelPage title="Reviews" text="Ratings of each service you offer">
      {reviews > 0 && <p className={p.total}><strong>{average.toFixed(1)}</strong> average from {reviews} reviews</p>}
      <ul className={p.lines}>
        {services.map((service) => (
          <li key={service.id}>
            <strong>{service.name}</strong>
            <span className={p.meter} aria-hidden="true"><i style={{ width: `${((service.rating ?? 0) / 5) * 100}%` }} /></span>
            <Rating service={service} />
          </li>
        ))}
      </ul>
    </PanelPage>
  );
}
