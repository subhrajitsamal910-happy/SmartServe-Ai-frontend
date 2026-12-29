import Icon from "../../../admin/components/Icon";
import d from "../../styles/ProviderDashboard.module.css";

export default function PeriodSelect({ label, options, value, onChange }) {
  return (
    <span className={d.select}>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
      </select>
      <Icon name="chevron" size={15} />
    </span>
  );
}
