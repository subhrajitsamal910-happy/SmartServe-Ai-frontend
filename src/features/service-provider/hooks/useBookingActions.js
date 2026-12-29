import { useRef, useState } from "react";
import { changeBooking } from "../services/providerScheduleService";
import { keepBookingFocus } from "../utils/bookingFocus";

const DONE = { accept: "accepted", reject: "rejected", complete: "marked as done" };

/** Accept, Reject and Mark Done, for the table and for the details window alike. */
export default function useBookingActions(showToast) {
  const running = useRef(new Set());
  const [saving, setSaving] = useState([]); // IDs that are being saved
  const [dialog, setDialog] = useState(null); // { booking, action } waiting for a confirmation
  const [result, setResult] = useState(null); // { id, message, tone } of the latest change

  /** Resolves to a problem text, or "" when it is saved or already on its way. */
  const run = async (booking, action, reason) => {
    const { id, customer } = booking;
    if (running.current.has(id)) return "";
    running.current.add(id);
    setSaving([...running.current]);
    const restoreFocus = keepBookingFocus(id);
    let problem = "";
    try {
      await changeBooking(booking, action, reason);
      const message = `${customer}'s booking #${id} was ${DONE[action]}.`;
      setResult({ id, message, tone: "success" });
      setDialog(null);
      showToast(message);
    } catch (error) {
      problem = error.message;
    }
    running.current.delete(id);
    setSaving([...running.current]);
    restoreFocus();
    return problem;
  };

  const request = async (booking, action) => {
    if (action !== "accept") {
      setDialog({ booking, action });
      return;
    }
    const message = await run(booking, action);
    if (!message) return;
    setResult({ id: booking.id, message, tone: "error" });
    showToast(message, "error");
  };

  return { saving, dialog, result, request, run, closeDialog: () => setDialog(null), clearResult: () => setResult(null) };
}
