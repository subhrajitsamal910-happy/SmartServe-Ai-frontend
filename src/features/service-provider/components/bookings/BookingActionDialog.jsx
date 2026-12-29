import { useState } from "react";
import { useProviderSchedule } from "../../hooks/useProviderSchedule";
import { actionsFor } from "../../utils/bookingSelectors";
import { formatSlot, longDate } from "../../utils/providerSchedule";
import Modal from "../Modal";
import BookingStatus from "./BookingStatus";
import p from "../../styles/ProviderLayout.module.css";

const REASON_LENGTH = 200;

/** Asks before a booking is rejected or marked as done. `booking` is the record as it was when this opened. */
export default function BookingActionDialog({ booking, action, actions }) {
  const { bookings, settings, today } = useProviderSchedule();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const { saving, run, closeDialog } = actions;
  const latest = bookings.find((item) => item.id === booking.id);
  const possible = Boolean(latest) && actionsFor(latest).includes(action);
  const busy = saving.includes(booking.id);
  const reject = action === "reject";

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setError(await run(booking, action, reason));
  };

  return (
    <Modal
      title={reject ? "Reject booking" : "Mark booking as done"}
      icon={reject ? "close" : "check"}
      keepOnBackdrop
      onClose={closeDialog}
      footer={
        <>
          <button type="button" className={p.secondary} onClick={closeDialog}>{possible ? "Cancel" : "Close"}</button>
          {possible && !error && (
            <button type="submit" form="booking-action" className={reject ? p.danger : p.primary} disabled={busy}>
              {reject ? "Reject booking" : "Mark Done"}
            </button>
          )}
        </>
      }
    >
      <form id="booking-action" className={p.stack} onSubmit={submit}>
        <p>
          {reject ? "Reject" : "Confirm that you finished"} <strong>{booking.serviceName}</strong> for <strong>{booking.customer}</strong> (#{booking.id}),{" "}
          {longDate(booking.date)}, {formatSlot(booking, settings.hours)}{reject ? "?" : "."}
        </p>
        {reject ? (
          <div className={p.field}>
            <label htmlFor="reject-reason">Reason (optional)</label>
            <input id="reject-reason" maxLength={REASON_LENGTH} value={reason} onChange={(event) => setReason(event.target.value)} />
          </div>
        ) : (
          <p className={p.muted}>The amount stays pending in Earnings until it is paid.</p>
        )}
        {!reject && booking.date > today && <p className={p.note}>This service is scheduled for a later day. Continue only if the work is already finished.</p>}
        {(error || !possible) && (
          <p className={p.error} role="alert">
            {error || "This booking changed in the meantime."} {latest && <>Its status is now <BookingStatus status={latest.status} /></>}
          </p>
        )}
      </form>
    </Modal>
  );
}
