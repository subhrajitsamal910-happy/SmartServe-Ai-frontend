import Icon from "../../../admin/components/Icon";
import { useProviderUi } from "../../hooks/useProviderSchedule";
import { actionsFor } from "../../utils/bookingSelectors";
import b from "../../styles/ManageBookings.module.css";

const BUTTONS = {
  accept: { label: "Accept", icon: "check" },
  reject: { label: "Reject", icon: "close" },
  complete: { label: "Mark Done", icon: "check" },
};

/** Buttons for what a booking's status allows. `onView` adds View Details. */
export default function BookingActions({ booking, onView }) {
  const { bookingActions } = useProviderUi();
  const about = `${booking.customer}, booking ${booking.id}`;
  const saving = bookingActions.saving.includes(booking.id);
  return (
    <div className={b.actions}>
      {onView && (
        <button type="button" data-kind="view" aria-label={`View Details: ${about}`} onClick={onView}><Icon name="eye" size={16} /> View Details</button>
      )}
      {actionsFor(booking).map((action) => (
        <button
          key={action}
          type="button"
          data-kind={action}
          disabled={saving}
          aria-label={`${BUTTONS[action].label}: ${about}`}
          onClick={() => bookingActions.request(booking, action)}
        >
          <Icon name={BUTTONS[action].icon} size={15} /> {BUTTONS[action].label}
        </button>
      ))}
    </div>
  );
}
