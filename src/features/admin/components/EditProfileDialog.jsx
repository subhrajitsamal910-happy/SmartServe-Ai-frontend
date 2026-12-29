import { useDashboard } from "../hooks/useDashboard";
import useForm from "../hooks/useForm";
import { formatDateTime, formatLongDate, formatMobile } from "../utils/format";
import { isEmail, normaliseMobile, requireFields } from "../utils/validation";
import Dialog from "./Dialog";
import FormField from "./FormField";
import FormFooter from "./FormFooter";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

const labels = {
  name: "Full name",
  email: "Email address",
  mobile: "Phone number",
  address: "Address",
  bio: "Bio",
};

function validate(values) {
  const errors = requireFields(values, labels);
  if (!errors.email && !isEmail(values.email)) errors.email = "Enter a valid email address.";
  if (!errors.mobile && !normaliseMobile(values.mobile)) {
    errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  }
  return errors;
}

export default function EditProfileDialog({ onClose }) {
  const { data, run, showToast } = useDashboard();
  const { name, email, mobile, address, bio, role, joinedOn, lastLogin, status } = data.profile;

  const form = useForm({
    initial: { name, email, mobile: formatMobile(mobile), address, bio },
    validate,
    onSubmit: async (values) => {
      const { persisted } = await run((api) =>
        api.updateProfile({
          name: values.name.trim(),
          email: values.email.trim(),
          mobile: normaliseMobile(values.mobile),
          address: values.address.trim(),
          bio: values.bio.trim(),
        }),
      );
      onClose();
      if (persisted) showToast("Profile updated.");
      else showToast("Profile updated until you reload. This browser could not store it.", "error");
    },
  });

  return (
    <Dialog title="Edit Profile" icon="edit" wide keepOnBackdrop onClose={onClose}>
      <form {...form.formProps} className={s.formGrid}>
        <FormField label={labels.name} maxLength="60" autoComplete="name" {...form.bind("name")} />
        <FormField label={labels.email} type="email" maxLength="120" autoComplete="email" hint="Display only. Your login does not change." {...form.bind("email")} />
        <FormField label={labels.mobile} type="tel" autoComplete="tel" {...form.bind("mobile")} />
        <FormField label={labels.address} maxLength="160" autoComplete="off" {...form.bind("address")} />
        <FormField label={labels.bio} as="textarea" wide maxLength="300" {...form.bind("bio")} />
        <dl className={p.readOnly} aria-label="Details that cannot be edited">
          <div><dt>Role</dt><dd>{role}</dd></div>
          <div><dt>Account Status</dt><dd>{status}</dd></div>
          <div><dt>Joined On</dt><dd>{formatLongDate(joinedOn)}</dd></div>
          <div><dt>Last Login</dt><dd>{formatDateTime(lastLogin)}</dd></div>
        </dl>
        <FormFooter form={form} submitLabel="Save Changes" onCancel={onClose} />
      </form>
    </Dialog>
  );
}
