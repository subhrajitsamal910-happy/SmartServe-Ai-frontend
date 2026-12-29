import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import PanelPage from "../components/PanelPage";
import { AddServiceDialog, EditServiceDialog } from "../components/ServiceForm";
import ServiceImage, { Rating } from "../components/ServiceImage";
import { dayLink } from "../data/navigation";
import { useProviderSchedule } from "../hooks/useProviderSchedule";
import { plural } from "../utils/providerSchedule";
import p from "../styles/ProviderLayout.module.css";

export default function ProviderServices() {
  const { services, schedule, today } = useProviderSchedule();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const only = services.find((service) => service.id === params.get("service"));
  const filter = only?.name ?? category;
  const visible = services.filter((service) => (only ? service === only : !category || service.category === category));
  const [dialog, setDialog] = useState(null); // { type, id }
  const chosen = services.find((service) => service.id === dialog?.id);
  const daysAhead = (id) => Object.entries(schedule).filter(([date, day]) => date >= today && day[id]).length;
  return (
    <PanelPage
      title="My Services"
      text="Everything you offer. Use Active Services to manage hours by date."
      action={<button type="button" className={p.primary} onClick={() => setDialog({ type: "add" })}>Add New Service</button>}
    >
      {filter && (
        <div className={p.filters}>
          <span role="status">Showing <strong>{filter}</strong>: {plural(visible.length, "service")}</span>
          <button type="button" className={p.textButton} onClick={() => setParams({})}>Show all services</button>
        </div>
      )}
      {visible.length === 0 && (
        <p className={p.empty}>{filter ? "You do not offer a service in this category yet." : "You do not offer any services yet."} Use Add New Service to create one.</p>
      )}
      <ul className={p.catalogue}>
        {visible.map((service) => (
          <li key={service.id}>
            <ServiceImage service={service} className={p.catalogueImage} />
            <div>
              <h2>{service.name}</h2>
              <p>{service.description}</p>
              <p className={p.muted}>{service.category} · {service.location}</p>
              <p><Rating service={service} /> <span className={p.muted}>· scheduled on {plural(daysAhead(service.id), "upcoming day")}</span></p>
            </div>
            <div className={p.buttons}>
              <button type="button" className={p.secondary} aria-label={`Edit ${service.name}`} onClick={() => setDialog({ type: "edit", id: service.id })}>Edit</button>
              <button type="button" className={p.secondary} aria-label={`Schedule ${service.name}`} onClick={() => setDialog({ type: "add", id: service.id })}>Schedule</button>
            </div>
          </li>
        ))}
      </ul>
      {dialog?.type === "add" && (
        <AddServiceDialog date={today} serviceId={dialog.id} onClose={() => setDialog(null)} onSaved={(date) => navigate(dayLink(date))} />
      )}
      {dialog?.type === "edit" && chosen && <EditServiceDialog service={chosen} onClose={() => setDialog(null)} />}
    </PanelPage>
  );
}
