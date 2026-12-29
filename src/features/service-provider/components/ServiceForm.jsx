import { useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../admin/components/Icon";
import useForm from "../../admin/hooks/useForm";
import useImageDraft from "../../admin/hooks/useImageDraft";
import { SERVICE_CATEGORIES } from "../data/providerScheduleDemo";
import { BOOKINGS_ROUTE } from "../data/navigation";
import { useProviderSchedule, useProviderUi } from "../hooks/useProviderSchedule";
import useServiceImage from "../hooks/useServiceImage";
import { createService, scheduleService, updateService } from "../services/providerScheduleService";
import { cleanText, dayOf, longDate, parseDay, sameName, slotProblem } from "../utils/providerSchedule";
import FormField from "./FormField";
import Modal from "./Modal";
import SlotEditor from "./SlotEditor";
import p from "../styles/ProviderLayout.module.css";

const DEFAULT_SLOTS = [{ start: "09:00", end: "12:00" }];

function ImageField({ image }) {
  const input = useRef(null);
  const button = useRef(null);
  return (
    <div className={`${p.imageField} ${p.wide}`}>
      {image.preview ? <img src={image.preview} alt="Selected service" /> : <span className={p.placeholder} aria-hidden="true"><Icon name="camera" size={24} /></span>}
      <div>
        <span>Photo (optional)</span>
        <div className={p.buttons}>
          <button ref={button} type="button" className={p.secondary} onClick={() => input.current.click()}>
            <Icon name="upload" size={16} /> {image.busy ? "Checking…" : image.preview ? "Replace" : "Choose photo"}
          </button>
          {image.preview && (
            <button
              type="button"
              className={p.textButton}
              onClick={() => {
                image.remove();
                button.current.focus();
              }}
            >
              Remove photo
            </button>
          )}
        </div>
        <small>JPG, PNG or WebP, up to 2 MB</small>
        {image.error && <p className={p.error} role="alert">{image.error}</p>}
      </div>
      <input
        ref={input}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        aria-label="Service photo file"
        onChange={(event) => {
          image.choose(event.target.files[0]);
          event.target.value = ""; // lets the same file be chosen again
        }}
      />
    </div>
  );
}

function DetailFields({ form, image }) {
  return (
    <>
      <FormField label="Service name" autoComplete="off" {...form.bind("name")} />
      <FormField label="Category" options={[["", "Select a category"], ...SERVICE_CATEGORIES.map((name) => [name, name])]} {...form.bind("category")} />
      <FormField label="Short description" autoComplete="off" wide {...form.bind("description")} />
      <FormField label="Location" autoComplete="off" wide {...form.bind("location")} />
      <ImageField image={image} />
    </>
  );
}

function HoursFields({ form, label }) {
  const { error } = form.bind("slots");
  return (
    <>
      <fieldset className={p.wide}>
        <legend>Hours</legend>
        <SlotEditor slots={form.values.slots} label={label} onChange={(slots) => form.setValue("slots", slots)} />
        {error && <p className={p.error} role="alert">{error}</p>}
      </fieldset>
      <label className={`${p.check} ${p.wide}`}>
        <input
          type="checkbox"
          role="switch"
          checked={form.values.status === "available"}
          onChange={(event) => form.setValue("status", event.target.checked ? "available" : "paused")}
        />
        <span>{form.values.status === "available" ? "Available" : "Paused"}</span>
      </label>
    </>
  );
}

function detailErrors({ name, category, description, location }, services, ownId) {
  const errors = {};
  const text = cleanText(name);
  if (text.length < 2 || text.length > 60) errors.name = "Enter a name of 2 to 60 characters.";
  else if (services.some((item) => item.id !== ownId && sameName(item.name, text))) errors.name = "You already have a service with this name.";
  if (!category) errors.category = "Choose a category.";
  const length = cleanText(description).length;
  if (length === 0 || length > 120) errors.description = "Enter a description of up to 120 characters.";
  if (cleanText(location).length < 2 || cleanText(location).length > 80) errors.location = "Enter a location of 2 to 80 characters.";
  return errors;
}

const hourErrors = ({ slots }) => (slotProblem(slots) ? { slots: slotProblem(slots) } : {});

/** useForm that also passes on a conflict with a confirmed appointment. */
function useServiceForm({ initial, validate, save, message, onClose }) {
  const { showToast } = useProviderUi();
  const [conflict, setConflict] = useState("");
  const form = useForm({
    initial,
    validate,
    onSubmit: async (values) => {
      setConflict("");
      try {
        const saved = await save(values);
        showToast(message(saved, values));
        onClose(saved, values);
      } catch (error) {
        setConflict(error.conflictDate ?? "");
        throw error;
      }
    },
  });
  return { ...form, conflict };
}

function ServiceModal({ title, icon, form, image, submit, onClose, children }) {
  const id = useId();
  return (
    <Modal
      title={title}
      icon={icon}
      size="wide"
      keepOnBackdrop
      onClose={onClose}
      footer={
        <>
          <button type="button" className={p.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" form={id} className={p.primary} disabled={form.submitting || image.busy}>{form.submitting ? "Saving…" : submit}</button>
        </>
      }
    >
      <form id={id} className={p.form} {...form.formProps}>{children}</form>
      {form.formError && (
        <p className={p.error} role="alert">
          {form.formError} {form.conflict && <Link to={`${BOOKINGS_ROUTE}?date=${form.conflict}`}>Open Manage Bookings</Link>}
        </p>
      )}
    </Modal>
  );
}

/** Schedules an existing service, or creates a new one with its first day. */
export function AddServiceDialog({ date, serviceId = "", onClose, onSaved }) {
  const state = useProviderSchedule();
  const { services, today, profile } = state;
  const [creating, setCreating] = useState(services.length === 0);
  const image = useImageDraft("", { webp: true });

  const form = useServiceForm({
    initial: {
      serviceId, name: "", category: "", description: "", location: profile.location,
      date: date < today ? today : date, slots: DEFAULT_SLOTS, status: "available",
    },
    validate: (values) => {
      const errors = {};
      if (creating) Object.assign(errors, detailErrors(values, services));
      else if (!values.serviceId) errors.serviceId = "Choose a service.";
      else if (dayOf(state, values.date)[values.serviceId]) errors.serviceId = "This service is already scheduled on this date. Edit its hours instead.";
      if (!parseDay(values.date)) errors.date = "Choose a valid date.";
      else if (values.date < today) errors.date = "Choose today or a later date.";
      return { ...errors, ...hourErrors(values) };
    },
    save: (values) => {
      const entry = { status: values.status, slots: values.slots };
      return creating ? createService(values, image.value, values.date, entry) : scheduleService(values.serviceId, values.date, entry);
    },
    message: (saved, values) => `${saved.name} is scheduled for ${longDate(values.date)}.`,
    onClose: (saved, values) => {
      onClose();
      if (values) onSaved?.(values.date, saved.id);
    },
  });

  return (
    <ServiceModal title="Add New Service" icon="plus" submit={creating ? "Create and schedule" : "Schedule service"} form={form} image={image} onClose={onClose}>
      <fieldset className={`${p.choices} ${p.wide}`}>
        <legend>What would you like to do?</legend>
        <label><input type="radio" name="mode" checked={!creating} disabled={services.length === 0} onChange={() => setCreating(false)} /> Schedule an existing service</label>
        <label><input type="radio" name="mode" checked={creating} onChange={() => setCreating(true)} /> Create a new service</label>
      </fieldset>
      {creating ? (
        <DetailFields form={form} image={image} />
      ) : (
        <FormField label="Service" options={[["", "Select a service"], ...services.map((item) => [item.id, item.name])]} wide {...form.bind("serviceId")} />
      )}
      <FormField label="Date" type="date" min={today} wide {...form.bind("date")} />
      <HoursFields form={form} label="New service" />
    </ServiceModal>
  );
}

/** Edits a service. With a `date` it also edits the hours of that day. */
export function EditServiceDialog({ service: current, date, onClose }) {
  const state = useProviderSchedule();
  // The records the form was filled from. Newer changes are detected when saving.
  const [{ service, before }] = useState({ service: current, before: date && dayOf(state, date)[current.id] });
  const image = useImageDraft(useServiceImage(service), { webp: true });
  const { name, category, description, location } = service;

  const form = useServiceForm({
    initial: { name, category, description, location, ...before },
    validate: (values) => ({ ...(before && hourErrors(values)), ...detailErrors(values, state.services, service.id) }),
    save: (values) =>
      updateService(service, values, image.value, before && { date, before, entry: { status: values.status, slots: values.slots } }),
    message: (saved) => `${saved.name} updated.`,
    onClose: () => onClose(),
  });

  return (
    <ServiceModal title={`Edit ${name}`} icon="edit" submit="Save changes" form={form} image={image} onClose={onClose}>
      {before && (
        <>
          <h3 className={p.wide}>Only {longDate(date)}</h3>
          <HoursFields form={form} label={name} />
        </>
      )}
      <h3 className={p.wide}>Service details <small>These apply to every date. Hours, ratings and past bookings stay the same.</small></h3>
      <DetailFields form={form} image={image} />
    </ServiceModal>
  );
}
