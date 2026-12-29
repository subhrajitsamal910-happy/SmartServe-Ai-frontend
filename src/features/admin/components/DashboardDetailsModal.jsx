import { useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { ENTITIES } from "../utils/entities";
import { statusLabel } from "../utils/providers";
import Dialog from "./Dialog";
import StatusPill from "./StatusPill";
import s from "../styles/AdminDashboard.module.css";

// Buttons offered for a record: [label, target status, service function, style].
function actionsFor(entity, record) {
  if (entity === "providers" && record.status !== "Verified") {
    const approve = [record.status === "Suspended" ? "Reactivate provider" : "Approve provider", "Verified", "setProviderStatus", "primaryButton"];
    return record.status === "Pending"
      ? [["Reject", "Rejected", "setProviderStatus", "dangerButton"], approve]
      : [approve];
  }
  if (entity === "services") {
    return record.status === "Active"
      ? [["Make unavailable", "Inactive", "setServiceStatus", "secondaryButton"]]
      : [["Make available", "Active", "setServiceStatus", "primaryButton"]];
  }
  if (entity === "bookings" && record.status === "Pending") {
    return [
      ["Cancel booking", "Cancelled", "setBookingStatus", "dangerButton"],
      ["Confirm booking", "Confirmed", "setBookingStatus", "primaryButton"],
    ];
  }
  if (entity === "bookings" && record.status === "Confirmed") {
    return [
      ["Cancel booking", "Cancelled", "setBookingStatus", "dangerButton"],
      ["Mark completed", "Completed", "setBookingStatus", "primaryButton"],
    ];
  }
  return [];
}

// Bookings that belong to the record being viewed.
const relatedBookings = {
  customers: (record) => (booking) => booking.customer === record.name,
  providers: (record) => (booking) => booking.provider === record.name,
  services: (record) => (booking) => booking.service === record.name,
  payments: (record) => (booking) => booking.id === record.bookingId,
};

export default function DashboardDetailsModal({ entity, id }) {
  const { data, run, pushPanel, showToast } = useDashboard();
  const [busy, setBusy] = useState(false);
  const config = ENTITIES[entity];
  const record = data[entity].find((item) => item.id === id);

  if (!record) {
    return (
      <Dialog title={`${config.singular} Details`} icon={config.icon}>
        <p className={s.empty}>This record is no longer available.</p>
      </Dialog>
    );
  }

  const actions = actionsFor(entity, record);
  const related = relatedBookings[entity] && data.bookings.filter(relatedBookings[entity](record));

  const perform = async (method, status) => {
    setBusy(true);
    try {
      await run((api) => api[method](id, status), `${config.name(record)} is now ${statusLabel(status).toLowerCase()}.`);
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={`${config.singular} Details`}
      icon={config.icon}
      footer={
        actions.length > 0 &&
        actions.map(([label, status, method, style]) => (
          <button key={label} type="button" className={s[style]} disabled={busy} onClick={() => perform(method, status)}>
            {label}
          </button>
        ))
      }
    >
      <div className={s.recordTitle}>
        <div>
          <h3>{config.name(record)}</h3>
          <p>{record.id}</p>
        </div>
        <StatusPill status={record.status} />
      </div>
      <dl className={s.details}>
        {config.fields(record).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {related && (
        <>
          <h4 className={s.subheading}>{entity === "payments" ? "Related booking" : "Recent bookings"}</h4>
          {related.length === 0 ? (
            <p className={s.empty}>No sample bookings for this record.</p>
          ) : (
            <ul className={s.recordList}>
              {related.map((booking) => (
                <li key={booking.id}>
                  <button type="button" onClick={() => pushPanel({ type: "record", entity: "bookings", id: booking.id })}>
                    <span className={s.eventText}>
                      <strong>#{booking.id}</strong>
                      <span>{booking.service} · {booking.customer}</span>
                    </span>
                    <StatusPill status={booking.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Dialog>
  );
}
