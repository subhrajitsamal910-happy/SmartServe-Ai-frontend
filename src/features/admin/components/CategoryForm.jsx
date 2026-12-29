import { useId, useRef, useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import useCategoryImage from "../hooks/useCategoryImage";
import useForm from "../hooks/useForm";
import useImageDraft from "../hooks/useImageDraft";
import { countLabel, validateCategory } from "../utils/categories";
import FormField from "./FormField";
import FormFooter from "./FormFooter";
import Icon from "./Icon";
import Switch from "./Switch";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminServiceCategories.module.css";

const empty = { name: "", description: "", status: "Active" };
const nameLabel = <>Category Name <span className={c.required} aria-hidden="true">*</span></>;

function UploadCloud() {
  return (
    <svg viewBox="0 0 32 24" width="34" height="26" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M25.6 9.2A9.6 9.6 0 0 0 7.2 7.3 7.6 7.6 0 0 0 8 22.5h17a6.7 6.7 0 0 0 .6-13.3Z" />
      <path fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M16 18.5V10m-4 3.8 4-4 4 4" />
    </svg>
  );
}

/** Upload tile with drag and drop. Once there is a picture it can be replaced or removed. */
function ImagePicker({ image }) {
  const inputRef = useRef(null);
  const tileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const errorId = useId();
  const open = () => inputRef.current.click();

  return (
    <div className={c.picker}>
      <div
        className={c.tile}
        data-dragging={dragging || undefined}
        aria-busy={image.busy}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget) && setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          image.choose(event.dataTransfer.files[0]);
        }}
      >
        <button ref={tileRef} type="button" className={c.upload} aria-describedby={image.error ? errorId : undefined} onClick={open}>
          {image.preview ? (
            <>
              <img src={image.preview} alt="Selected category" />
              <span className={c.srOnly}>Replace image</span>
            </>
          ) : (
            <>
              <UploadCloud />
              <strong>{image.busy ? "Checking..." : "Upload Image"}</strong>
              <span>(JPG, PNG)</span>
            </>
          )}
        </button>
        {image.preview && (
          <div className={c.tileActions}>
            <button type="button" tabIndex={-1} aria-hidden="true" onClick={open}>Replace</button>
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => {
                image.remove();
                tileRef.current.focus();
              }}
            >
              Remove
            </button>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        hidden
        aria-label="Category image file"
        onChange={(event) => {
          image.choose(event.target.files[0]);
          event.target.value = ""; // lets the same file be chosen again
        }}
      />
      {image.error && <p id={errorId} className={s.fieldError} role="alert">{image.error}</p>}
    </div>
  );
}

function StatusField({ status, onChange }) {
  const id = useId();
  return (
    <div className={c.statusField}>
      <span id={id}>Status</span>
      <label data-status={status}>
        <Switch
          name="status"
          aria-labelledby={id}
          checked={status === "Active"}
          onChange={(event) => onChange(event.target.checked ? "Active" : "Inactive")}
        />
        <span>{status}</span>
      </label>
    </div>
  );
}

/** Always-visible form for a new category. `onAdded` receives the saved record. */
export function AddCategoryForm({ onAdded, ref }) {
  const { data, run } = useDashboard();
  const image = useImageDraft();
  const form = useForm({
    initial: empty,
    validate: (values) => validateCategory(values, data.categories),
    onSubmit: async (values) => {
      const saved = await run((api) => api.addCategory({ ...values, image: image.value }), (category) => `${category.name} added.`);
      form.reset();
      image.reset();
      onAdded(saved);
    },
  });
  const waiting = form.submitting || image.busy;

  return (
    <section className={c.addCard} aria-labelledby="add-category-title" ref={ref}>
      <h2 id="add-category-title">
        <span className={c.plusDisc}><Icon name="plus" size={14} /></span>
        Add New Service Category
      </h2>
      <form
        {...form.formProps}
        className={c.addForm}
        onSubmit={(event) => {
          if (image.busy) event.preventDefault();
          else form.formProps.onSubmit(event);
        }}
      >
        <ImagePicker image={image} />
        <FormField label={nameLabel} placeholder="Enter category name..." autoComplete="off" aria-required="true" {...form.bind("name")} />
        <FormField label="Description (Optional)" as="textarea" rows="2" placeholder="Enter description..." {...form.bind("description")} />
        <StatusField status={form.values.status} onChange={(status) => form.setValue("status", status)} />
        {/* aria-disabled keeps keyboard focus here; the form itself ignores a second submit. */}
        <button type="submit" className={c.addButton} aria-disabled={waiting}>
          <Icon name="plus" size={18} /> {form.submitting ? "Adding..." : "Add Category"}
        </button>
        {form.formError && <p className={`${s.formError} ${c.formMessage}`} role="alert">{form.formError}</p>}
      </form>
    </section>
  );
}

/** Edit fields for `category`, the version that was opened. */
export function EditCategoryForm({ category, services, onDone }) {
  const { data, run } = useDashboard();
  const image = useImageDraft(useCategoryImage(category));
  const form = useForm({
    initial: { name: category.name, description: category.description, status: category.status },
    validate: (values) => validateCategory(values, data.categories, category.id),
    onSubmit: async (values) => {
      await run(
        (api) => api.updateCategory(category.id, { ...values, image: image.value }, category.version),
        (saved) => `${saved.name} updated.`,
      );
      onDone();
    },
  });
  const deactivating = category.status === "Active" && form.values.status === "Inactive" && services > 0;

  return (
    <form
      {...form.formProps}
      className={c.editForm}
      onSubmit={(event) => {
        if (image.busy) event.preventDefault();
        else form.formProps.onSubmit(event);
      }}
    >
      <ImagePicker image={image} />
      <div className={c.editFields}>
        <FormField label={nameLabel} autoComplete="off" aria-required="true" {...form.bind("name")} />
        <FormField label="Description (Optional)" as="textarea" {...form.bind("description")} />
        <StatusField status={form.values.status} onChange={(status) => form.setValue("status", status)} />
        {deactivating && (
          <p className={c.hint} role="status">
            Saving will stop new services and providers from using this category. Its {countLabel(services, "service")} will stay.
          </p>
        )}
      </div>
      <FormFooter form={form} submitLabel="Save Changes" onCancel={onDone} />
    </form>
  );
}
