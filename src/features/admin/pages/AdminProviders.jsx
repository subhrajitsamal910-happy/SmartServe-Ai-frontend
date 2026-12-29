import { useMemo, useRef, useState } from "react";
import banner from "../../../assets/images/providers/provider-banner.webp";
import AddProviderModal from "../components/AddProviderModal";
import Icon from "../components/Icon";
import { BulkApproveDialog, ProviderActionDialog, ProviderDetails } from "../components/ProviderDialogs";
import ProviderSearch from "../components/ProviderSearch";
import ProviderStats from "../components/ProviderStats";
import ProviderTable from "../components/ProviderTable";
import { useDashboard } from "../hooks/useDashboard";
import useProviderFilters from "../hooks/useProviderFilters";
import { countStatuses, PAGE_SIZE, PROVIDER_STATUSES, providerCategories, selectProviders, SORT_OPTIONS } from "../utils/providers";
import c from "../styles/AdminProviders.module.css";

const NO_FILTERS = { query: "", status: "", category: "" };

function Picker({ label, value, onChange, children }) {
  return (
    <div className={c.picker}>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
      <Icon name="chevron" size={15} />
    </div>
  );
}

export default function AdminProviders() {
  const { data, loadError, refresh, openPanel } = useDashboard();
  const { providers, services } = data;
  const { filters: requested, viewId, update } = useProviderFilters();
  const [dialog, setDialog] = useState(null); // { type, provider } or { type: "bulk" }
  const [selection, setSelection] = useState({ list: "", ids: [] });
  const listRef = useRef(null);

  const categories = useMemo(
    () => [...new Set(providers.flatMap((provider) => providerCategories(provider, services)))].sort(),
    [providers, services],
  );
  const counts = useMemo(() => countStatuses(providers), [providers]);

  // A category from an old link that no longer exists shows the full list.
  const category = categories.includes(requested.category) ? requested.category : "";
  const { query, status, sort } = requested;
  const rows = useMemo(
    () => selectProviders(providers, { query, status, category, sort }, services),
    [providers, services, query, status, category, sort],
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(requested.page, pages);

  // A selection belongs to one page of one filtered list.
  const list = JSON.stringify([query, status, category, sort, page]);
  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selected = selection.list === list ? visible.filter((provider) => selection.ids.includes(provider.id)) : [];
  const pendingCount = selected.filter((provider) => provider.status === "Pending").length;
  const select = (ids) => setSelection({ list, ids });

  const reset = () => update(NO_FILTERS);
  const closeDialog = () => setDialog(null);
  const closeDetails = () => update({ view: "" }, { replace: true });

  const finish = (type) => {
    closeDialog();
    if (type === "bulk") select([]);
    if (type === "delete" && viewId) closeDetails();
    // The button that opened the dialog may be gone, so keep keyboard users in the list.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) listRef.current?.focus({ preventScroll: true });
    });
  };

  return (
    <div className={c.page}>
      <section className={c.hero}>
        <span className={c.heroIcon}><Icon name="users" size={34} /></span>
        <div className={c.heroCopy}>
          <h1>Provider Management</h1>
          <p>Manage all service providers on the platform</p>
        </div>
        <img src={banner} alt="" width="1774" height="887" />
      </section>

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

      <ProviderStats
        total={providers.length}
        counts={counts}
        trends={data.providerTrends}
        selected={status}
        onSelect={(next) => (next ? update({ status: next === status ? "" : next }) : reset())}
      />

      <div className={c.toolbar}>
        <Picker label="Filter by status" value={status} onChange={(value) => update({ status: value })}>
          <option value="">All Status</option>
          {PROVIDER_STATUSES.map((item) => <option key={item}>{item}</option>)}
        </Picker>
        <Picker label="Filter by category" value={category} onChange={(value) => update({ category: value })}>
          <option value="">All Categories</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </Picker>
        <Picker label="Sort providers" value={sort} onChange={(value) => update({ sort: value === "newest" ? "" : value })}>
          {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>Sort By: {option.label}</option>)}
        </Picker>
        <ProviderSearch label="Search by name, email or phone" placeholder="Search by name, email or phone…" className={c.search} />
        <button type="button" className={c.add} onClick={() => openPanel({ type: "addProvider" })}>
          <Icon name="plus" size={18} /> Add Provider
        </button>
      </div>

      {selected.length > 0 && (
        <div className={c.selection} role="region" aria-label="Selected providers">
          <strong role="status">{selected.length} selected</strong>
          <span>{pendingCount === 0 ? "None of them is pending verification." : `${pendingCount} pending verification`}</span>
          <button type="button" onClick={() => select([])}>Clear</button>
          <button type="button" data-primary disabled={pendingCount === 0} onClick={() => setDialog({ type: "bulk" })}>
            Approve selected{pendingCount > 0 && ` (${pendingCount})`}
          </button>
        </div>
      )}

      <ProviderTable
        ref={listRef}
        rows={rows}
        page={page}
        pages={pages}
        selected={selected.map((provider) => provider.id)}
        onSelect={select}
        onPage={(number) => update({ page: number === 1 ? "" : String(number) })}
        onView={(id) => update({ view: id })}
        onAction={(type, provider) => setDialog({ type, provider })}
        onReset={reset}
      />

      {viewId && (
        <ProviderDetails
          key={viewId}
          id={viewId}
          onClose={closeDetails}
          onAction={(type, provider) => setDialog({ type, provider })}
        />
      )}
      {dialog?.type === "edit" && <AddProviderModal providerId={dialog.provider.id} onClose={() => finish("edit")} />}
      {dialog?.type === "bulk" && <BulkApproveDialog providers={selected} onClose={closeDialog} onDone={finish} />}
      {dialog && dialog.type !== "edit" && dialog.type !== "bulk" && (
        <ProviderActionDialog type={dialog.type} provider={dialog.provider} onClose={closeDialog} onDone={finish} />
      )}
    </div>
  );
}
