import { useState } from "react";
import { formatNumber } from "../utils/format";
import Dialog from "./Dialog";
import FormField from "./FormField";
import Icon from "./Icon";
import ProviderSearch from "./ProviderSearch";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProviders.module.css";
import v from "../styles/AdminProviderVerification.module.css";

const TABS = [
  { status: "Pending", label: "Pending Verification", icon: "clock" },
  { status: "Approved", label: "Approved", icon: "checkCircle" },
  { status: "Rejected", label: "Rejected", icon: "xCircle" },
];

function FilterDialog({ filters, categories, onApply, onReset, onClose }) {
  const [values, setValues] = useState({ category: filters.category, from: filters.from, to: filters.to, sort: filters.sort });
  const [error, setError] = useState("");

  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (event) => {
      setValues({ ...values, [name]: event.target.value });
      setError("");
    },
  });

  const submit = (event) => {
    event.preventDefault();
    // A half-typed date has an empty value, so ask the inputs themselves.
    const { from, to } = event.currentTarget.elements;
    if (from.validity.badInput || to.validity.badInput) setError("Enter complete dates.");
    else if (values.from && values.to && values.from > values.to) setError("The start date must not be after the end date.");
    else onApply({ ...values, sort: values.sort === "oldest" ? "oldest" : "" });
  };

  return (
    <Dialog title="Filter Applications" icon="filter" onClose={onClose}>
      <form className={s.formGrid} onSubmit={submit} noValidate>
        <FormField label="Service category" options={categories} placeholder="All categories" wide {...bind("category")} />
        <FormField label="Applied from" type="date" error={error} {...bind("from")} />
        <FormField label="Applied to" type="date" {...bind("to")} />
        <fieldset className={v.order}>
          <legend>Order</legend>
          {[["newest", "Newest first"], ["oldest", "Oldest first"]].map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="sort" value={value} checked={values.sort === value} onChange={bind("sort").onChange} />
              {label}
            </label>
          ))}
        </fieldset>
        <div className={s.formFooter}>
          <button type="button" className={`${s.secondaryButton} ${v.reset}`} onClick={onReset}>Reset</button>
          <button type="button" className={s.secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={s.primaryButton}>Apply</button>
        </div>
      </form>
    </Dialog>
  );
}

export default function VerificationToolbar({ filters, counts, categories, onChange }) {
  const [filtering, setFiltering] = useState(false);
  const active = [filters.category, filters.from || filters.to, filters.sort === "oldest"].filter(Boolean).length;
  const apply = (changes) => {
    setFiltering(false);
    onChange(changes);
  };

  return (
    <div className={v.toolbar}>
      <div className={v.tabs} role="group" aria-label="Verification queue">
        {TABS.map(({ status, label, icon }) => (
          <button
            key={status}
            type="button"
            data-tone={status}
            aria-pressed={filters.status === status}
            onClick={() => onChange({ status: status === "Pending" ? "" : status })}
          >
            <Icon name={icon} size={18} />
            {label}
            <span className={v.count}>{formatNumber(counts[status])}</span>
          </button>
        ))}
      </div>
      <ProviderSearch label="Search by name or email" placeholder="Search by name or email…" className={p.search} />
      <button type="button" className={v.filter} aria-haspopup="dialog" onClick={() => setFiltering(true)}>
        <Icon name="filter" size={17} />
        Filter
        {active > 0 && <span className={v.count}>{active}<span className={p.srOnly}> active</span></span>}
        <Icon name="chevron" size={15} />
      </button>
      {filtering && (
        <FilterDialog
          filters={filters}
          categories={categories}
          onApply={apply}
          onReset={() => apply({ category: "", from: "", to: "", sort: "" })}
          onClose={() => setFiltering(false)}
        />
      )}
    </div>
  );
}
