import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../../admin/components/Icon";
import { ProviderUiContext, useProviderSchedule } from "../hooks/useProviderSchedule";
import useBookingActions from "../hooks/useBookingActions";
import useBookingQuery from "../hooks/useBookingQuery";
import { forgetSession } from "../services/providerScheduleService";
import { keepBookingFocus } from "../utils/bookingFocus";
import BookingActionDialog from "./bookings/BookingActionDialog";
import BookingDetails from "./bookings/BookingDetails";
import { ConfirmModal } from "./Modal";
import ProviderHeader from "./ProviderHeader";
import ProviderSidebar from "./ProviderSidebar";
import p from "../styles/ProviderLayout.module.css";

/** Sidebar, header, messages and booking details for every provider page. */
export default function ProviderLayout() {
  const { temporary } = useProviderSchedule();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [toasts, setToasts] = useState([]);
  const nextToast = useRef(0);
  const menuButton = useRef(null);
  const signedOut = useRef(false);
  const bookingId = params.get("booking");

  const showToast = useCallback((message, tone = "success") => {
    nextToast.current += 1;
    const id = nextToast.current;
    setToasts((current) => [...current.slice(-1), { id, message, tone }]);
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4500);
  }, []);
  const bookingQuery = useBookingQuery();
  const bookingActions = useBookingActions(showToast);
  const ui = { showToast, confirmLogout: () => setLeaving(true), bookingQuery, bookingActions };

  useEffect(() => () => {
    if (signedOut.current) forgetSession();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const button = menuButton.current;
    const onKeyDown = (event) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // Leave focus alone when a dialog has already taken it.
      requestAnimationFrame(() => !document.querySelector("dialog[open]") && button?.focus());
    };
  }, [menuOpen]);

  const signOut = () => {
    signedOut.current = true;
    navigate("/login");
  };

  const closeBooking = () => {
    const restoreFocus = keepBookingFocus(bookingId);
    const next = new URLSearchParams(params);
    next.delete("booking");
    setParams(next, { replace: true, preventScrollReset: true });
    restoreFocus();
  };

  return (
    <ProviderUiContext.Provider value={ui}>
      <div className={p.shell}>
        <ProviderSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <div className={p.main} inert={menuOpen}>
          <ProviderHeader menuOpen={menuOpen} menuButton={menuButton} onMenu={() => setMenuOpen(true)} />
          <main className={p.content}>
            {temporary && (
              <p className={p.warning} role="alert">
                <Icon name="alert" size={18} /> This browser could not store your latest changes. They will be lost when you reload.
              </p>
            )}
            <Suspense fallback={<p className={p.loading} role="status">Loading…</p>}>
              <Outlet />
            </Suspense>
          </main>
        </div>

        {bookingId && <BookingDetails key={bookingId} id={bookingId} actions={bookingActions} onClose={closeBooking} />}
        {bookingActions.dialog && <BookingActionDialog {...bookingActions.dialog} actions={bookingActions} />}
        {leaving && (
          <ConfirmModal title="Log out" icon="logout" action="Log out" onClose={() => setLeaving(false)} onConfirm={signOut}>
            <p>You will return to the login page. Your services, schedule and bookings stay saved in this browser.</p>
          </ConfirmModal>
        )}
        <div className={p.toasts} role="status" aria-live="polite">
          {toasts.map((toast) => (
            <p key={toast.id} data-tone={toast.tone}><Icon name={toast.tone === "error" ? "alert" : "check"} size={17} /> {toast.message}</p>
          ))}
        </div>
      </div>
    </ProviderUiContext.Provider>
  );
}
