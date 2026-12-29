import { useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { countLabel, formatDay } from "../utils/categories";
import { CategoryStatus } from "./CategoryTable";
import CategoryImage from "./CategoryImage";
import { EditCategoryForm } from "./CategoryForm";
import Dialog from "./Dialog";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import c from "../styles/AdminServiceCategories.module.css";

function Missing({ title, onClose }) {
  return (
    <Dialog
      title={title}
      icon="grid"
      onClose={onClose}
      footer={<button type="button" className={s.secondaryButton} onClick={onClose}>Close</button>}
    >
      <p className={s.empty}>This category no longer exists. It may have been deleted in another tab.</p>
    </Dialog>
  );
}

export function CategoryDetails({ category, onClose, onEdit }) {
  const { openPanel } = useDashboard();
  if (!category) return <Missing title="Category Details" onClose={onClose} />;
  const { name, description, services, providers, status, createdAt, updatedAt } = category;
  return (
    <Dialog
      title="Category Details"
      icon="grid"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={onClose}>Close</button>
          <button type="button" className={s.primaryButton} onClick={() => onEdit(category)}><Icon name="edit" size={16} /> Edit</button>
        </>
      }
    >
      <CategoryImage category={category} className={c.detailImage} />
      <div className={c.detailTitle}>
        <h3>{name}</h3>
        <span className={c.status} data-status={status}><CategoryStatus status={status} /></span>
      </div>
      <p className={c.detailText}>{description || "No description."}</p>
      <dl className={s.details}>
        <div>
          <dt>Services</dt>
          <dd>
            {services > 0 ? (
              <button
                type="button"
                className={s.linkButton}
                onClick={() => openPanel({ type: "records", entity: "services", title: name, category: name })}
              >
                View {countLabel(services, "service")}
              </button>
            ) : (
              "0"
            )}
          </dd>
        </div>
        <div><dt>Providers</dt><dd>{providers}</dd></div>
        <div><dt>Created on</dt><dd>{formatDay(createdAt)}</dd></div>
        <div><dt>Last updated</dt><dd>{updatedAt ? formatDay(updatedAt) : "Not changed yet"}</dd></div>
      </dl>
    </Dialog>
  );
}

/** `category` is the current record. The form keeps the version it was opened with. */
export function EditCategoryDialog({ category, onClose }) {
  const [opened, setOpened] = useState(category);
  const outdated = Boolean(category) && category.version !== opened?.version;
  if (!opened) return <Missing title="Edit Category" onClose={onClose} />;
  return (
    <Dialog title="Edit Category" icon="edit" wide keepOnBackdrop onClose={onClose}>
      {(!category || outdated) && (
        <div className={c.notice} role="alert">
          <span>
            {category
              ? "This category was changed in another tab. Load the latest details before saving. This replaces what you typed."
              : "This category was deleted in another tab, so changes cannot be saved."}
          </span>
          {category && <button type="button" onClick={() => setOpened(category)}>Load latest</button>}
        </div>
      )}
      <EditCategoryForm key={opened.version ?? 0} category={opened} services={opened.services} onDone={onClose} />
    </Dialog>
  );
}

/** Runs one change, shows its error in the dialog and closes on success. */
function useAction(onClose) {
  const { run } = useDashboard();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const perform = async (action, message) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await run(action, message);
      onClose();
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };
  return { busy, error, perform };
}

const deactivate = (category) => (api) => api.setCategoryStatus(category.id, "Inactive", category.version);

export function DeactivateDialog({ category, onClose }) {
  const { busy, error, perform } = useAction(onClose);
  if (!category) return <Missing title="Deactivate Category" onClose={onClose} />;
  const { name, services } = category;
  return (
    <Dialog
      title="Deactivate Category"
      icon="pause"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={onClose}>Cancel</button>
          <button type="button" className={s.primaryButton} disabled={busy} onClick={() => perform(deactivate(category), `${name} deactivated.`)}>
            Deactivate
          </button>
        </>
      }
    >
      <div className={c.confirm}>
        <p><strong>{name}</strong> has {countLabel(services, "linked service")}.</p>
        <p>They stay as they are, but the category cannot be chosen for new services or providers until you activate it again.</p>
        {error && <p className={s.formError} role="alert">{error}</p>}
      </div>
    </Dialog>
  );
}

export function DeleteCategoryDialog({ category, onClose }) {
  const { busy, error, perform } = useAction(onClose);
  if (!category) return <Missing title="Delete Category" onClose={onClose} />;
  const { id, name, services, providers, status, version } = category;
  const blocked = services + providers > 0;
  const links = [services && countLabel(services, "service"), providers && countLabel(providers, "provider")].filter(Boolean).join(" and ");
  return (
    <Dialog
      title="Delete Category"
      icon="trash"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={onClose}>Cancel</button>
          {blocked && status === "Active" && (
            <button type="button" className={s.primaryButton} disabled={busy} onClick={() => perform(deactivate(category), `${name} deactivated.`)}>
              Deactivate instead
            </button>
          )}
          {!blocked && (
            <button
              type="button"
              className={s.dangerButton}
              disabled={busy}
              onClick={() => perform((api) => api.deleteCategory(id, version), `${name} deleted.`)}
            >
              Delete Category
            </button>
          )}
        </>
      }
    >
      <div className={c.confirm}>
        {blocked ? (
          <>
            <p><strong>{name}</strong> cannot be deleted because it is used by {links}.</p>
            <p>
              {status === "Active"
                ? "You can deactivate it instead. Linked records stay, and it can no longer be chosen for new ones."
                : "It is already inactive, so it cannot be chosen for new records."}
            </p>
          </>
        ) : (
          <>
            <p>Delete <strong>{name}</strong>? It has 0 linked services.</p>
            <p>This cannot be undone.</p>
          </>
        )}
        {error && <p className={s.formError} role="alert">{error}</p>}
      </div>
    </Dialog>
  );
}
