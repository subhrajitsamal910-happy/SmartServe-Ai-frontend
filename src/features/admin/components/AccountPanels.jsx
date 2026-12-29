import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROFILE_ROUTE } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import Dialog from "./Dialog";
import Icon from "./Icon";
import Switch from "./Switch";
import s from "../styles/AdminDashboard.module.css";

const PREFERENCES = [
  ["provider", "New providers", "When a provider is added and needs verification"],
  ["service", "New services", "When a service is added"],
  ["booking", "Booking updates", "When a booking is confirmed, completed or cancelled"],
  ["complaint", "Complaint updates", "When a complaint is resolved"],
];

export function SettingsPanel() {
  const { data, run, closePanel, reloadPhoto } = useDashboard();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  return (
    <Dialog title="Settings" icon="settings">
      <ul className={s.recordList}>
        <li>
          <button
            type="button"
            onClick={() => {
              closePanel();
              navigate(PROFILE_ROUTE);
            }}
          >
            <Icon name="user" />
            <span className={s.eventText}>
              <strong>Admin Profile</strong>
              <span>Your details, photo and security preferences</span>
            </span>
            <Icon name="arrowRight" size={17} />
          </button>
        </li>
      </ul>
      <h3 className={s.subheading}>Notify me about</h3>
      <ul className={s.preferences}>
        {PREFERENCES.map(([key, label, description]) => (
          <li key={key}>
            <label>
              <span className={s.eventText}>
                <strong>{label}</strong>
                <span>{description}</span>
              </span>
              <Switch
                checked={data.settings[key]}
                onChange={(event) => {
                  const settings = { ...data.settings, [key]: event.target.checked };
                  run((api) => api.updateSettings(settings));
                }}
              />
            </label>
          </li>
        ))}
      </ul>
      <h3 className={s.subheading}>Demo data</h3>
      <p className={s.complaintText}>
        {confirming
          ? "This removes every change you made here, including your profile details and photo."
          : "Restore the dashboard to its original sample data."}
      </p>
      <div className={s.buttonRow}>
        {confirming ? (
          <>
            <button type="button" className={s.secondaryButton} onClick={() => setConfirming(false)}>Keep my changes</button>
            <button
              type="button"
              className={s.dangerButton}
              onClick={async () => {
                await run((api) => api.resetDemoData(), "Demo data restored.");
                await reloadPhoto();
                closePanel();
              }}
            >
              Yes, reset
            </button>
          </>
        ) : (
          <button type="button" className={s.secondaryButton} onClick={() => setConfirming(true)}>Reset demo data</button>
        )}
      </div>
    </Dialog>
  );
}

export function LogoutPanel() {
  const { closePanel } = useDashboard();
  const navigate = useNavigate();
  return (
    <Dialog
      title="Log out?"
      icon="logout"
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={closePanel}>Cancel</button>
          {/* No session exists yet. Clear the auth token here once login stores one. */}
          <button type="button" className={s.primaryButton} onClick={() => navigate("/login")}>Log out</button>
        </>
      }
    >
      <p className={s.complaintText}>You will return to the login page.</p>
    </Dialog>
  );
}
