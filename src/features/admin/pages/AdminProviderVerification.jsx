import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import VerificationBanner, { VerificationInfo } from "../components/VerificationBanner";
import { VerificationDecisionDialog, VerificationReviewDialog } from "../components/VerificationReviewDialog";
import VerificationStats from "../components/VerificationStats";
import VerificationTable from "../components/VerificationTable";
import VerificationToolbar from "../components/VerificationToolbar";
import { PROVIDERS_ROUTE } from "../data/navigation";
import { REQUIRED_LABELS } from "../data/verificationData";
import { useDashboard } from "../hooks/useDashboard";
import useVerificationFilters from "../hooks/useVerificationFilters";
import { countStatuses, providerCategories } from "../utils/providers";
import { PAGE_SIZE, selectApplications } from "../utils/verification";
import p from "../styles/AdminProviders.module.css";
import v from "../styles/AdminProviderVerification.module.css";

const NO_FILTERS = { query: "", category: "", from: "", to: "", sort: "" };

export default function AdminProviderVerification() {
  const { data, loadError, refresh } = useDashboard();
  const { providers, services } = data;
  const { filters: requested, viewId, file, update } = useVerificationFilters();
  const navigate = useNavigate();
  const listRef = useRef(null);
  const [selection, setSelection] = useState({ list: "", ids: [] });
  const [decision, setDecision] = useState(null); // { type, provider }
  const [reviewIds, setReviewIds] = useState([]); // selected applications being reviewed in turn

  const counts = useMemo(() => countStatuses(providers), [providers]);
  const categories = useMemo(
    () => [...new Set(providers.flatMap((provider) => providerCategories(provider, services)))].sort(),
    [providers, services],
  );
  const filters = useMemo(
    () => (categories.includes(requested.category) ? requested : { ...requested, category: "" }),
    [requested, categories],
  );
  const rows = useMemo(() => selectApplications(providers, filters, services), [providers, filters, services]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);

  // A selection belongs to one page of one filtered queue.
  const list = JSON.stringify({ ...filters, page });
  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selected = selection.list === list ? visible.map((item) => item.id).filter((id) => selection.ids.includes(id)) : [];
  const select = (ids) => setSelection({ list, ids });

  const open = (id, type) => update({ view: id, file: type ?? "" });
  const close = () => {
    setReviewIds([]);
    update({ view: "", file: "" }, { replace: true });
  };

  /** The next selected application that still exists and still needs the same kind of review. */
  const nextAfter = (id) => {
    const rest = reviewIds.slice(reviewIds.indexOf(id) + 1);
    return rest.find((next) => providers.some((item) => item.id === next && (filters.status !== "Pending" || item.status === "Pending")));
  };
  const goNext = (id) => {
    const next = nextAfter(id);
    if (next) update({ view: next, file: "" }, { replace: true });
    else close();
  };

  // The control that had focus may be gone after a decision, so keep keyboard users in the results.
  const focusList = (always) =>
    requestAnimationFrame(() => {
      if (always || document.activeElement === document.body) listRef.current?.focus({ preventScroll: !always });
    });

  const finish = (id) => {
    setDecision(null);
    if (viewId) goNext(id);
    focusList(false);
  };

  const reviewing = reviewIds.includes(viewId) && reviewIds.length > 1;

  return (
    <div className={`${p.page} ${v.page}`}>
      <VerificationBanner />

      {loadError && (
        <div className={p.notice} role="alert">
          <span>The queue could not be refreshed, so it may be out of date.</span>
          <button type="button" onClick={refresh}>Retry</button>
        </div>
      )}
      {data.temporary && (
        <div className={p.notice} role="alert">
          <span>This browser could not store your latest changes. They are temporary and will be lost when you reload.</span>
        </div>
      )}

      <VerificationStats
        total={providers.length}
        counts={counts}
        trends={data.providerTrends}
        onSelect={(status) => (status ? update({ status: status === "Pending" ? "" : status }) : navigate(PROVIDERS_ROUTE))}
      />
      <VerificationToolbar filters={filters} counts={counts} categories={categories} onChange={update} />

      {selected.length > 0 && (
        <div className={p.selection} role="region" aria-label="Selected applications">
          <strong role="status">{selected.length} selected</strong>
          <span>Each application gets its own decision.</span>
          <button type="button" onClick={() => select([])}>Clear</button>
          <button
            type="button"
            data-primary
            onClick={() => {
              setReviewIds(selected);
              open(selected[0]);
            }}
          >
            Review selected
          </button>
        </div>
      )}

      <VerificationTable
        ref={listRef}
        rows={rows}
        queue={filters.status}
        queueTotal={counts[filters.status]}
        page={page}
        pages={pages}
        selected={selected}
        onSelect={select}
        onPage={(number) => update({ page: number === 1 ? "" : String(number) })}
        onOpen={open}
        onDecide={(type, provider) => setDecision({ type, provider })}
        onReset={() => update(NO_FILTERS)}
      />

      <VerificationInfo
        requirements={REQUIRED_LABELS}
        onViewVerified={() => {
          update({ ...NO_FILTERS, status: "Approved" });
          focusList(true);
        }}
      />

      {viewId && (
        <VerificationReviewDialog
          key={viewId}
          id={viewId}
          fileType={file}
          position={reviewing ? { number: reviewIds.indexOf(viewId) + 1, total: reviewIds.length } : null}
          onFile={(type) => update({ file: type }, { replace: true })}
          onDecide={(type, provider) => setDecision({ type, provider })}
          onNext={() => goNext(viewId)}
          onClose={close}
        />
      )}
      {decision && (
        <VerificationDecisionDialog
          type={decision.type}
          provider={decision.provider}
          onOpenFile={(id, type) => {
            setDecision(null);
            update({ view: id, file: type }, { replace: Boolean(viewId) });
          }}
          onClose={() => setDecision(null)}
          onDone={finish}
        />
      )}
    </div>
  );
}
