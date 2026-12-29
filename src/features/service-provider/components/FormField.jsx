import { useId } from "react";
import p from "../styles/ProviderLayout.module.css";

/** Labelled input, or a select when there are `options` ([value, text] pairs). */
export default function FormField({ label, error, hint, options, as: Control = options ? "select" : "input", wide, ...props }) {
  const id = useId();
  const described = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return (
    <div className={wide ? `${p.field} ${p.wide}` : p.field}>
      <label htmlFor={id}>{label}</label>
      <Control id={id} aria-invalid={Boolean(error)} aria-describedby={described || undefined} {...props}>
        {options?.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </Control>
      {hint && <p id={`${id}-hint`} className={p.muted}>{hint}</p>}
      {error && <p id={`${id}-error`} className={p.error}>{error}</p>}
    </div>
  );
}
