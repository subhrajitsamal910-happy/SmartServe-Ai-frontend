import { useEffect, useRef } from "react";
import Icon from "../../admin/components/Icon";
import { formatSlot } from "../utils/providerSchedule";
import ServiceImage, { Rating } from "./ServiceImage";
import p from "../styles/ProviderLayout.module.css";
import c from "../styles/ActiveServices.module.css";

export default function ActiveServiceRow({ row, dayName, hours, isNew, canEdit, onView, onEdit, onToggle }) {
  const { service, slots, status } = row;
  const { name, description, location } = service;
  const available = status === "available";
  const ref = useRef(null);

  useEffect(() => {
    if (isNew) ref.current.scrollIntoView({ block: "nearest" });
  }, [isNew]);

  return (
    <li className={c.row} ref={ref} data-new={isNew || undefined}>
      <button type="button" className={c.photo} tabIndex={-1} aria-hidden="true" onClick={onView}>
        <ServiceImage service={service} className={c.thumb} />
      </button>
      <div className={c.identity}>
        <h3><button type="button" title={name} onClick={onView}>{name}</button></h3>
        <p title={description}>{description}</p>
        <p title={location}><Icon name="pin" size={15} /> {location}</p>
        <Rating service={service} />
      </div>
      <div className={c.time}>
        {slots.map((slot) => <strong key={slot.start}><Icon name="clock" size={16} /> {formatSlot(slot, hours)}</strong>)}
        <span className={p.pill} data-tone={status}>{available ? "Available" : "Paused"}</span>
      </div>
      <div className={c.rowActions}>
        {canEdit && (
          <>
            <button type="button" aria-label={`Edit ${name} for ${dayName}`} onClick={onEdit}><Icon name="edit" size={16} /> Edit</button>
            <button type="button" aria-label={`${available ? "Pause" : "Resume"} ${name} for ${dayName}`} onClick={onToggle}>
              <Icon name={available ? "pause" : "play"} size={16} /> {available ? "Pause" : "Resume"}
            </button>
          </>
        )}
      </div>
    </li>
  );
}
