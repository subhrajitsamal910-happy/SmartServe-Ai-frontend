import { useId } from "react";
import s from "../styles/AdminDashboard.module.css";

/** Labelled input, select (pass `options`) or textarea (`as="textarea"`). */
export default function FormField({ label, error, hint, as = "input", options, placeholder, wide, ...props }) {
  const id = useId();
  const messageId = `${id}-message`;
  const shared = {
    ...props,
    id,
    className: s.control,
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? messageId : undefined,
  };

  let control;
  if (options) {
    control = (
      <select {...shared}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    );
  } else if (as === "textarea") {
    control = <textarea rows="3" placeholder={placeholder} {...shared} />;
  } else {
    control = <input placeholder={placeholder} {...shared} />;
  }

  return (
    <div className={`${s.field} ${wide ? s.fieldWide : ""}`}>
      <label htmlFor={id}>{label}</label>
      {control}
      {(error || hint) && (
        <p id={messageId} className={error ? s.fieldError : s.fieldHint}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
