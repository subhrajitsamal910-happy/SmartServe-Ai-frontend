import { useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { matchesQuery } from "../utils/complaints";
import ComplaintSummary from "./ComplaintSummary";
import Dialog from "./Dialog";
import ListControls from "./ListControls";
import s from "../styles/AdminDashboard.module.css";

const TITLES = { reply: "Reply to which complaint?", status: "Update which complaint?", contact: "Contact which customer?" };

export default function ComplaintPicker({ action, onPick, onClose }) {
  const { data } = useDashboard();
  const [query, setQuery] = useState("");
  const visible = data.complaints.filter((complaint) => matchesQuery(complaint, query));

  return (
    <Dialog title={TITLES[action]} icon="search" onClose={onClose}>
      <ListControls query={query} onQuery={setQuery} label="Search by name, ID, category or issue" />
      {visible.length === 0 ? (
        <p className={s.empty}>No matching complaints.</p>
      ) : (
        <ul className={s.recordList}>
          {visible.map((complaint) => (
            <li key={complaint.id}>
              <button type="button" onClick={() => onPick(complaint.id)}>
                <ComplaintSummary complaint={complaint} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
