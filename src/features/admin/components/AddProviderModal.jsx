import { useId, useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import useForm from "../hooks/useForm";
import { activeCategoryNames } from "../utils/categories";
import { providerServices, serviceLabel } from "../utils/providers";
import { isEmail, normaliseMobile, requireFields } from "../utils/validation";
import Dialog from "./Dialog";
import FormField from "./FormField";
import FormFooter from "./FormFooter";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminProviders.module.css";

const empty = { name: "", email: "", mobile: "", category: "", services: [], experience: "", city: "", address: "" };
const labels = {
  name: "Provider name",
  email: "Email address",
  mobile: "Mobile number",
  experience: "Experience",
  category: "Service category",
  city: "City",
  address: "Address",
};

const toValues = (provider) => ({
  ...Object.fromEntries(Object.keys(empty).map((field) => [field, String(provider[field] ?? "")])),
  services: providerServices(provider),
});

/** Checkbox list. The fieldset carries the name, so a validation error can focus it. */
function ServiceOptions({ options, value, error, onChange }) {
  const errorId = useId();
  return (
    <fieldset name="services" tabIndex={-1} className={c.serviceField} aria-describedby={error ? errorId : undefined}>
      <legend>Services</legend>
      <div>
        {options.map((name) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={value.includes(name)}
              onChange={() => onChange(value.includes(name) ? value.filter((item) => item !== name) : [...value, name])}
            />
            {serviceLabel(name)}
          </label>
        ))}
      </div>
      {error && <p id={errorId} className={s.fieldError}>{error}</p>}
    </fieldset>
  );
}

function ProviderForm({ provider, onDone, onCancel }) {
  const { data, run } = useDashboard();
  // A provider keeps services and a category that are no longer offered to new ones.
  const own = provider ? providerServices(provider) : [];
  const active = activeCategoryNames(data.categories);
  const available = data.services.filter(
    (service) => (service.status === "Active" && active.includes(service.category)) || own.includes(service.name),
  );
  const names = [...new Set([...available.map((service) => service.name), ...own])];
  const usable = available.map((service) => service.category).filter((category) => active.includes(category));
  const categories = [...new Set([...usable, ...(provider ? [provider.category] : [])])].sort();
  const inCategory = (category) => (name) => available.some((item) => item.name === name && item.category === category);

  const validate = (values) => {
    const errors = requireFields(values, labels);
    if (!errors.email && !isEmail(values.email)) errors.email = "Enter a valid email address.";
    if (!errors.mobile && !normaliseMobile(values.mobile)) errors.mobile = "Enter a valid 10-digit mobile number.";
    const years = Number(values.experience);
    if (!errors.experience && !(Number.isInteger(years) && years >= 0 && years <= 60)) {
      errors.experience = "Enter whole years between 0 and 60.";
    }
    if (values.services.length === 0) errors.services = "Choose at least one service.";
    else if (values.category && names.some(inCategory(values.category)) && !values.services.some(inCategory(values.category))) {
      errors.services = `Choose at least one service in ${values.category}.`;
    }
    return errors;
  };

  const form = useForm({
    initial: provider ? toValues(provider) : empty,
    validate,
    onSubmit: async ({ services, ...values }) => {
      const input = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
      input.mobile = normaliseMobile(values.mobile);
      input.experience = Number(values.experience);
      // The first service belongs to the main category; older lists show only that one.
      const matching = services.filter(inCategory(input.category));
      input.services = [...matching, ...services.filter((name) => !matching.includes(name))];
      input.service = input.services[0];
      if (provider) {
        await run((api) => api.updateProvider(provider.id, input, provider.version), `${input.name} updated.`);
      } else {
        await run(
          (api) => api.addProvider(input),
          `${input.name} added. Verification is pending.`,
          (saved) => ({ label: "View", ref: { entity: "providers", id: saved.id } }),
        );
      }
      onDone();
    },
  });

  return (
    <form {...form.formProps} className={s.formGrid}>
      <FormField label={labels.name} autoComplete="off" maxLength={80} {...form.bind("name")} />
      <FormField label={labels.email} type="email" autoComplete="off" {...form.bind("email")} />
      <FormField label={labels.mobile} type="tel" autoComplete="off" placeholder="9876543210" {...form.bind("mobile")} />
      <FormField label={labels.experience} type="number" min="0" max="60" placeholder="Years" {...form.bind("experience")} />
      <FormField label={labels.category} options={categories} placeholder="Select a category" {...form.bind("category")} />
      <FormField label={labels.city} autoComplete="off" {...form.bind("city")} />
      <ServiceOptions
        options={names}
        value={form.values.services}
        error={form.bind("services").error}
        onChange={(value) => form.setValue("services", value)}
      />
      <FormField label={labels.address} autoComplete="off" wide {...form.bind("address")} />
      <FormFooter form={form} submitLabel={provider ? "Save Changes" : "Add Provider"} onCancel={onCancel} />
    </form>
  );
}

/** Adds a provider, or edits `providerId` when it is given. */
export default function AddProviderModal({ providerId, onClose }) {
  const { data, closePanel } = useDashboard();
  const close = onClose ?? closePanel;
  const latest = data.providers.find((item) => item.id === providerId);
  // The record the form was filled from. Changes made elsewhere never overwrite typed text.
  const [opened, setOpened] = useState(latest);
  const removed = Boolean(opened) && !latest;
  const outdated = Boolean(latest) && latest.version !== opened.version;

  return (
    <Dialog title={opened ? "Edit Provider" : "Add Provider"} icon={opened ? "edit" : "userPlus"} wide keepOnBackdrop onClose={close}>
      {(removed || outdated) && (
        <div className={c.notice} role="alert">
          <span>
            {removed
              ? "This provider was deleted in another tab, so changes cannot be saved."
              : "This provider was changed in another tab. Load the latest details before saving. This replaces what you typed."}
          </span>
          {outdated && <button type="button" onClick={() => setOpened(latest)}>Load latest</button>}
        </div>
      )}
      <ProviderForm key={opened?.version ?? 0} provider={opened} onDone={close} onCancel={close} />
    </Dialog>
  );
}
