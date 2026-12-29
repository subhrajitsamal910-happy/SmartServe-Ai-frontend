import { useState } from "react";
import useForm from "../hooks/useForm";
import { requireFields } from "../utils/validation";
import Dialog from "./Dialog";
import FormField from "./FormField";
import FormFooter from "./FormFooter";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

const initial = { password: "", confirm: "" };

function validate({ password, confirm }) {
  const errors = requireFields({ password, confirm }, { password: "New password", confirm: "Confirm password" });
  if (!errors.password && password.length < 8) errors.password = "Use at least 8 characters.";
  if (!errors.confirm && confirm !== password) errors.confirm = "The two values do not match.";
  return errors;
}

function PasswordField({ label, ...field }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={p.passwordField}>
      <FormField label={label} type={visible ? "text" : "password"} autoComplete="off" {...field} />
      <button
        type="button"
        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        onClick={() => setVisible(!visible)}
      >
        <Icon name={visible ? "eyeOff" : "eye"} size={19} />
      </button>
    </div>
  );
}

/** Front-end preview only: the values live in this form and are never passed on. */
export default function PasswordDemoDialog() {
  const [done, setDone] = useState(false);
  const form = useForm({
    initial,
    validate,
    onSubmit: async () => {
      form.reset();
      setDone(true);
    },
  });

  return (
    <Dialog title="Change Password (Demo)" icon="lock" keepOnBackdrop>
      <p className={p.demoNote}>
        <Icon name="alert" size={18} />
        <span><strong>Demo only.</strong> Enter example values, never a real password. Nothing is saved or changed.</span>
      </p>
      <form {...form.formProps} className={`${s.formGrid} ${p.passwordForm}`} onInput={() => setDone(false)}>
        <PasswordField label="New password" {...form.bind("password")} />
        <PasswordField label="Confirm password" {...form.bind("confirm")} />
        <p role="status" className={p.demoResult}>
          {done && "Preview complete: the values matched and were cleared. No password was changed."}
        </p>
        <FormFooter form={form} submitLabel="Preview" />
      </form>
    </Dialog>
  );
}
