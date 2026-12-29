import { useRef, useState } from "react";

/**
 * Small form helper: values, per-field errors and an async submit.
 * `validate` returns { field: message }; errors thrown by `onSubmit` with a
 * `field` property are shown next to that field. After a successful submit the
 * form stays locked while it closes; call `reset` to use it again.
 */
export default function useForm({ initial, validate, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);
  const locked = useRef(false); // stops a second submit before the next render

  const setValue = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const showErrors = (next) => {
    setErrors(next);
    formRef.current?.elements[Object.keys(next)[0]]?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (locked.current) return;
    setFormError("");
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }
    locked.current = true;
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      if (error.field) showErrors({ [error.field]: error.message });
      else setFormError(error.message || "Something went wrong. Please try again.");
      locked.current = false;
      setSubmitting(false);
    }
  };

  const bind = (field) => ({
    name: field,
    value: values[field],
    error: errors[field],
    onChange: (event) => setValue(field, event.target.value),
  });

  const reset = () => {
    setValues(initial);
    setErrors({});
    locked.current = false;
    setSubmitting(false);
  };

  return { values, setValue, reset, bind, formError, submitting, formProps: { ref: formRef, onSubmit: handleSubmit, noValidate: true } };
}
