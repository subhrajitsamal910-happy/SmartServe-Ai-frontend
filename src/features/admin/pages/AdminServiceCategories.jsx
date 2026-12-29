import { useEffect, useMemo, useRef, useState } from "react";
import laptop from "../../../assets/images/service-categories/category-laptop.webp";
import plant from "../../../assets/images/service-categories/category-plant.webp";
import { CategoryDetails, DeactivateDialog, DeleteCategoryDialog, EditCategoryDialog } from "../components/CategoryDialogs";
import { AddCategoryForm } from "../components/CategoryForm";
import CategoryTable from "../components/CategoryTable";
import Icon from "../components/Icon";
import useCategoryFilters from "../hooks/useCategoryFilters";
import { useDashboard } from "../hooks/useDashboard";
import { listedLabel, paginate, selectCategories, summarize, withLinks } from "../utils/categories";
import c from "../styles/AdminServiceCategories.module.css";

const NO_FILTERS = { q: "", status: "" };
const DIALOGS = { edit: EditCategoryDialog, deactivate: DeactivateDialog, delete: DeleteCategoryDialog };

function Banner() {
  return (
    <section className={c.hero}>
      <span className={c.heroIcon} aria-hidden="true">
        <i /><i /><i />
        <Icon name="settings" size={36} />
      </span>
      <div className={c.heroCopy}>
        <h1>Service Category Management</h1>
        <p>Manage service categories for the platform</p>
      </div>
      <p className={c.slogan}>
        Organize Services,<br />Grow Your Business!
        <svg viewBox="0 0 150 12" aria-hidden="true" focusable="false"><path d="M3 9C42 3 96 1 147 4" /></svg>
      </p>
      <div className={c.heroArt}>
        <img src={laptop} alt="" />
        <img src={plant} alt="" />
      </div>
    </section>
  );
}

function StatCard({ tone, icon, value, label, ...props }) {
  return (
    <button type="button" className={c.stat} {...props}>
      <span className={c.statIcon} data-tone={tone}><Icon name={icon} size={tone === "total" || tone === "listed" ? 38 : 22} /></span>
      <span>
        <strong>{value}</strong>
        <span>{label}</span>
      </span>
    </button>
  );
}

export default function AdminServiceCategories() {
  const { data, loadError, refresh, run, showToast, openPanel } = useDashboard();
  const { filters, viewId, update } = useCategoryFilters();
  const [dialog, setDialog] = useState(null); // { type, id }
  const [newId, setNewId] = useState("");
  const listRef = useRef(null);
  const addRef = useRef(null);
  const toggling = useRef(false);

  const { categories, services, providers } = data;
  const rows = useMemo(() => withLinks(categories, services, providers), [categories, services, providers]);
  const totals = useMemo(() => summarize(rows), [rows]);
  const { query, status } = filters;
  const matching = useMemo(() => selectCategories(rows, { query, status }), [rows, query, status]);
  const { page, pages, start, visible } = paginate(matching, filters.page);
  const find = (id) => rows.find((row) => row.id === id);

  // The new row is marked only for a moment.
  useEffect(() => {
    if (!newId) return undefined;
    const timer = setTimeout(() => setNewId(""), 4000);
    return () => clearTimeout(timer);
  }, [newId]);

  const keepFocusInList = () =>
    requestAnimationFrame(() => {
      // The button that opened the dialog may be gone, so keep keyboard users in the list.
      if (document.activeElement === document.body) listRef.current?.focus({ preventScroll: true });
    });

  const closeDialog = () => {
    setDialog(null);
    keepFocusInList();
  };

  const toggleStatus = async (category) => {
    if (category.status === "Active" && category.services > 0) {
      setDialog({ type: "deactivate", id: category.id });
      return;
    }
    if (toggling.current) return;
    toggling.current = true;
    const next = category.status === "Active" ? "Inactive" : "Active";
    try {
      await run(
        (api) => api.setCategoryStatus(category.id, next, category.version),
        `${category.name} ${next === "Active" ? "activated" : "deactivated"}.`,
      );
      keepFocusInList();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      toggling.current = false;
    }
  };

  const reset = () => update(NO_FILTERS);
  const filterBy = (value) => update({ status: value === status ? "" : value });
  const ActiveDialog = dialog && DIALOGS[dialog.type];

  return (
    <div className={c.page}>
      <Banner />

      {loadError && (
        <div className={c.notice} role="alert">
          <span>The list could not be refreshed, so it may be out of date.</span>
          <button type="button" onClick={refresh}>Retry</button>
        </div>
      )}
      {data.temporary && (
        <div className={c.notice} role="alert">
          <span>This browser could not store your latest changes. They are temporary and will be lost when you reload.</span>
        </div>
      )}

      <div className={c.stats} role="group" aria-label="Category summary">
        <StatCard tone="total" icon="grid" value={totals.total} label="Total Categories" title="Show all categories" onClick={reset} />
        <StatCard
          tone="active" icon="check" value={totals.active} label="Active Categories"
          aria-pressed={status === "Active"} onClick={() => filterBy("Active")}
        />
        <StatCard
          tone="inactive" icon="pause" value={totals.inactive} label="Inactive Categories"
          aria-pressed={status === "Inactive"} onClick={() => filterBy("Inactive")}
        />
        <StatCard
          tone="listed" icon="star" value={listedLabel(totals.services)} label="Services Listed"
          aria-label={`${totals.services} Services Listed. Show the count of each category`} aria-haspopup="dialog"
          onClick={() => openPanel({ type: "categories" })}
        />
      </div>

      <AddCategoryForm
        ref={addRef}
        onAdded={(category) => {
          update({ ...NO_FILTERS, view: "" }, { replace: true });
          setNewId(category.id);
        }}
      />

      <CategoryTable
        ref={listRef}
        visible={visible}
        count={matching.length}
        start={start}
        page={page}
        pages={pages}
        status={status}
        isEmpty={rows.length === 0}
        newId={newId}
        onStatus={(value) => update({ status: value })}
        onPage={(number) => update({ page: number === 1 ? "" : String(number) })}
        onView={(id) => update({ view: id })}
        onAction={(type, category) => (type === "status" ? toggleStatus(category) : setDialog({ type, id: category.id }))}
        onReset={reset}
        onAddFirst={() => addRef.current.querySelector("input[name=name]").focus()}
      />

      {viewId && (
        <CategoryDetails
          key={viewId}
          category={find(viewId)}
          onClose={() => update({ view: "" }, { replace: true })}
          onEdit={({ id }) => setDialog({ type: "edit", id })}
        />
      )}
      {ActiveDialog && <ActiveDialog key={`${dialog.type}-${dialog.id}`} category={find(dialog.id)} onClose={closeDialog} />}
    </div>
  );
}
