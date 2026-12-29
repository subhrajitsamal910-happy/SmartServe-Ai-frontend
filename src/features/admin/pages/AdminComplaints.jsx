import { useMemo, useState } from "react";
import ComplaintBanner from "../components/ComplaintBanner";
import ComplaintContactDialog from "../components/ComplaintContactDialog";
import ComplaintDrawer from "../components/ComplaintDrawer";
import ComplaintList from "../components/ComplaintList";
import ComplaintOverview from "../components/ComplaintOverview";
import ComplaintPicker from "../components/ComplaintPicker";
import ComplaintQuickActions from "../components/ComplaintQuickActions";
import ComplaintReplyDialog from "../components/ComplaintReplyDialog";
import ComplaintReportDialog from "../components/ComplaintReportDialog";
import ComplaintStats from "../components/ComplaintStats";
import ComplaintStatusDialog from "../components/ComplaintStatusDialog";
import { COMPLAINT_STATUSES } from "../data/complaintData";
import useComplaintFilters from "../hooks/useComplaintFilters";
import { useDashboard } from "../hooks/useDashboard";
import { countBy, matchesFilters, PAGE_SIZE } from "../utils/complaints";
import c from "../styles/AdminComplaints.module.css";
import p from "../styles/AdminProfile.module.css";

const LOCAL_ONLY = "This browser could not store it, so it lasts until you reload.";

export default function AdminComplaints() {
  const { data, run, showToast } = useDashboard();
  const { complaints } = data;
  const { filters, viewId, update } = useComplaintFilters();
  // The open dialog: { type: "pick" | "reply" | "status" | "contact" | "report", id }
  const [dialog, setDialog] = useState(null);
  // Unsaved text, stored per action and complaint so it can never move to another customer.
  const [drafts, setDrafts] = useState({});

  const matches = useMemo(() => complaints.filter((item) => matchesFilters(item, filters)), [complaints, filters]);
  const counts = useMemo(() => countBy(complaints, "status", COMPLAINT_STATUSES), [complaints]);
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);

  const clearFilters = () => update({ q: "", status: "", category: "" });
  const closeDialog = () => setDialog(null);
  const selected = dialog?.id && complaints.find((item) => item.id === dialog.id);

  const draftKey = dialog && `${dialog.type}:${dialog.id}`;
  const saveDraft = (values) => setDrafts((current) => ({ ...current, [draftKey]: values }));
  const draftProps = {
    draft: drafts[draftKey],
    onDraft: saveDraft,
    // Closing keeps the draft for later. Cancel discards it.
    onClose: closeDialog,
    onCancel: () => {
      saveDraft(undefined);
      closeDialog();
    },
  };

  const finish = ({ persisted }, message) => {
    saveDraft(undefined);
    closeDialog();
    showToast(persisted ? message : `${message} ${LOCAL_ONLY}`, persisted ? "success" : "error");
  };

  const saveReply = async (text) => {
    const result = await run((api) => api.saveComplaintReply(selected.id, text, data.profile.name));
    finish(result, `Reply for ${selected.id} saved locally. Nothing was sent.`);
  };

  const saveStatus = async (status, note) => {
    const wasListed = matchesFilters(selected, filters);
    const result = await run((api) => api.updateComplaintStatus(selected.id, status, note));
    const hidden = wasListed && !matchesFilters(result.complaint, filters);
    finish(
      result,
      `${selected.id} is now ${status}.${hidden ? ` It left this list because you are showing ${filters.status} only.` : ""}`,
    );
  };

  return (
    <div className={p.page}>
      <ComplaintBanner />
      <ComplaintStats
        complaints={complaints}
        counts={counts}
        onFilter={(status) => (status ? update({ status }) : clearFilters())}
      />
      <div className={c.layout}>
        <ComplaintList
          matches={matches}
          filters={filters}
          page={page}
          pages={pages}
          onChange={update}
          onClear={clearFilters}
          onView={(id) => update({ view: id })}
          onReply={(id) => setDialog({ type: "reply", id })}
        />
        <div className={c.side}>
          <ComplaintOverview
            counts={counts}
            total={complaints.length}
            selected={filters.status}
            onSelect={(status) => update({ status: status === filters.status ? "" : status })}
          />
          <ComplaintQuickActions onOpen={setDialog} />
        </div>
      </div>

      {viewId && (
        <ComplaintDrawer
          key={`view:${viewId}`}
          id={viewId}
          onClose={() => update({ view: "" }, { replace: true })}
          onReply={(id) => setDialog({ type: "reply", id })}
          onStatus={(id) => setDialog({ type: "status", id })}
        />
      )}
      {dialog?.type === "pick" && (
        <ComplaintPicker
          action={dialog.action}
          onPick={(id) => setDialog({ type: dialog.action, id })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "report" && <ComplaintReportDialog matches={matches} filters={filters} onClose={closeDialog} />}
      {selected && dialog.type === "reply" && (
        <ComplaintReplyDialog key={draftKey} complaint={selected} onSave={saveReply} {...draftProps} />
      )}
      {selected && dialog.type === "status" && (
        <ComplaintStatusDialog key={draftKey} complaint={selected} onSave={saveStatus} {...draftProps} />
      )}
      {selected && dialog.type === "contact" && (
        <ComplaintContactDialog key={draftKey} complaint={selected} onClose={closeDialog} />
      )}
    </div>
  );
}
