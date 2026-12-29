import Icon from "../../admin/components/Icon";
import p from "../styles/ProviderLayout.module.css";

/** Start and end times of one service on one day. `label` names the service for screen readers. */
export default function SlotEditor({ slots, label, onChange }) {
  const change = (index, field, value) => onChange(slots.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot)));
  return (
    <div className={p.slots}>
      {slots.map((slot, index) => (
        <div key={index} className={p.slot}>
          <input type="time" name="slots" aria-label={`${label}, slot ${index + 1} start`} value={slot.start} onChange={(event) => change(index, "start", event.target.value)} />
          <span aria-hidden="true">–</span>
          <input type="time" aria-label={`${label}, slot ${index + 1} end`} value={slot.end} onChange={(event) => change(index, "end", event.target.value)} />
          {slots.length > 1 && (
            <button type="button" className={p.iconButton} aria-label={`Remove slot ${index + 1} of ${label}`} onClick={() => onChange(slots.filter((_, i) => i !== index))}>
              <Icon name="trash" size={16} />
            </button>
          )}
        </div>
      ))}
      <button type="button" className={p.textButton} aria-label={`Add time slot to ${label}`} onClick={() => onChange([...slots, { start: slots.at(-1)?.end ?? "", end: "" }])}>
        <Icon name="plus" size={15} /> Add time slot
      </button>
    </div>
  );
}
