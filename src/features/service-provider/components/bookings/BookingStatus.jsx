import Icon from "../../../admin/components/Icon";
import p from "../../styles/ProviderLayout.module.css";
import b from "../../styles/ManageBookings.module.css";

const GLYPHS = { Pending: "clock", Confirmed: "check", Completed: "check", Cancelled: "close" };

/** Coloured disc of a status. The status is always written next to it. */
export const StatusDisc = ({ status, size }) => (
  <i className={b.disc} data-tone={status} aria-hidden="true"><Icon name={GLYPHS[status] ?? "info"} size={size} /></i>
);

export default function BookingStatus({ status }) {
  return <span className={`${p.pill} ${b.status}`} data-tone={status}><StatusDisc status={status} size={11} /> {status}</span>;
}
