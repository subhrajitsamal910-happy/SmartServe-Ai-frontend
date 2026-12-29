// Complaint records for the admin area.
//
// Demo only: records stay in this browser and nothing is sent to customers.
// Replace these async functions with API calls to connect a backend.

import { CLOSED_STATUSES, seedComplaints } from "../data/complaintData";
import { recordComplaintEvent, takeLegacyComplaints } from "./dashboardService";
import { ACCOUNT_ID } from "./profileService";

export const COMPLAINT_STORAGE_KEY = `smartserve.admin.complaints.v1.${ACCOUNT_ID}`;

let memoryRecords = null; // used when localStorage is unavailable

function read() {
  if (memoryRecords) return memoryRecords;
  try {
    const saved = JSON.parse(localStorage.getItem(COMPLAINT_STORAGE_KEY));
    if (Array.isArray(saved) && saved.every((record) => record?.id && Array.isArray(record.replies))) return saved;
  } catch {
    // Blocked storage or unreadable data: start from the demo records.
  }
  // First visit: keep any complaint edited before this page existed.
  const records = [...takeLegacyComplaints(), ...seedComplaints()];
  write(records);
  return records;
}

/** Returns false when the change could only be kept until the page reloads. */
function write(records) {
  try {
    localStorage.setItem(COMPLAINT_STORAGE_KEY, JSON.stringify(records));
    memoryRecords = null;
    return true;
  } catch {
    memoryRecords = records;
    return false;
  }
}

function find(records, id) {
  const complaint = records.find((record) => record.id === id);
  if (!complaint) throw new Error("This complaint no longer exists.");
  return complaint;
}

const fieldError = (field, message) => Object.assign(new Error(message), { field });

/** All complaints, newest first. */
export async function getComplaints() {
  return [...read()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function markComplaintRead(id) {
  const records = read();
  const complaint = find(records, id);
  if (complaint.unread) {
    complaint.unread = false;
    write(records);
  }
}

/** Adds a note to the local thread. The complaint status does not change. */
export async function saveComplaintReply(id, text, author) {
  const message = text.trim();
  if (!message) throw fieldError("text", "Write a reply first.");
  const records = read();
  const complaint = find(records, id);
  complaint.replies.push({ id: `${id}-R${complaint.replies.length + 1}`, text: message, author, at: new Date().toISOString() });
  const persisted = write(records);
  recordComplaintEvent(complaint, "Complaint reply saved");
  return { persisted };
}

export async function updateComplaintStatus(id, status, note) {
  const records = read();
  const complaint = find(records, id);
  const reason = note.trim();
  if (status === complaint.status) throw fieldError("status", `This complaint is already ${status}.`);
  if (CLOSED_STATUSES.includes(status) && !reason) throw fieldError("note", "A note is required to close a complaint.");

  const at = new Date().toISOString();
  complaint.history.push({
    from: complaint.status,
    to: status,
    at,
    note: reason,
    ...(complaint.resolvedAt && { previousResolvedAt: complaint.resolvedAt }),
  });
  complaint.status = status;
  complaint.resolvedAt = status === "Resolved" ? at : null;
  const persisted = write(records);
  recordComplaintEvent(complaint, `Complaint ${status === "Pending" ? "set to pending" : status.toLowerCase()}`, status === "Resolved");
  return { persisted, complaint };
}

export async function resetComplaints() {
  write(seedComplaints());
}
