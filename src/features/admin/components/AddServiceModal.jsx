import { useDashboard } from "../hooks/useDashboard";
import useForm from "../hooks/useForm";
import { activeCategoryNames } from "../utils/categories";
import { requireFields } from "../utils/validation";
import Dialog from "./Dialog";
import FormField from "./FormField";
import FormFooter from "./FormFooter";
import s from "../styles/AdminDashboard.module.css";

const initial = { name: "", category: "", price: "", duration: "", status: "Active", description: "" };
const labels = {
  name: "Service name",
  category: "Service category",
  price: "Base price",
  duration: "Estimated duration",
  status: "Availability status",
  description: "Description",
};

function validate(values) {
  const errors = requireFields(values, labels);
  if (!errors.price && !(Number(values.price) > 0)) errors.price = "Enter a price greater than 0.";
  return errors;
}

export default function AddServiceModal() {
  const { data, run, closePanel } = useDashboard();
  const form = useForm({
    initial,
    validate,
    onSubmit: async (values) => {
      const service = {
        ...values,
        name: values.name.trim(),
        duration: values.duration.trim(),
        description: values.description.trim(),
        price: Number(values.price),
      };
      await run((api) => api.addService(service), `${service.name} added.`);
      closePanel();
    },
  });

  return (
    <Dialog title="Add Service" icon="grid" wide keepOnBackdrop>
      <form {...form.formProps} className={s.formGrid}>
        <FormField label={labels.name} autoComplete="off" {...form.bind("name")} />
        <FormField label={labels.category} options={activeCategoryNames(data.categories)} placeholder="Select a category" {...form.bind("category")} />
        <FormField label={`${labels.price} (₹)`} type="number" min="1" step="any" {...form.bind("price")} />
        <FormField label={labels.duration} placeholder="e.g. 2 hours" {...form.bind("duration")} />
        <FormField label={labels.status} options={["Active", "Inactive"]} placeholder="Select a status" {...form.bind("status")} />
        <FormField label={labels.description} as="textarea" wide {...form.bind("description")} />
        <FormFooter form={form} submitLabel="Add Service" />
      </form>
    </Dialog>
  );
}
