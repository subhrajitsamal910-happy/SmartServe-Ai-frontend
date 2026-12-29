import { useState } from "react";
import { ConfirmModal } from "../components/Modal";
import PanelPage from "../components/PanelPage";
import { useProviderSchedule, useProviderUi } from "../hooks/useProviderSchedule";
import {
  addSampleHistory, MAIN_ACCOUNT, REFERENCE_ACCOUNT, restoreDemo, saveSettings, switchAccount,
} from "../services/providerScheduleService";
import { createEarningsHistory } from "../data/earningsDemo";
import { formatSlot } from "../utils/providerSchedule";
import p from "../styles/ProviderLayout.module.css";

const HISTORY_IDS = createEarningsHistory().bookings.map((booking) => booking.id);
const ACCOUNTS = [
  [MAIN_ACCOUNT, "Main demo", "December 2025, with schedule and earnings history"],
  [REFERENCE_ACCOUNT, "Booking reference", "24 bookings of December 2026"],
];
const EXAMPLE = { start: "09:00", end: "17:30" };

export default function ProviderSettings() {
  const { account, bookings, settings } = useProviderSchedule();
  const { showToast } = useProviderUi();
  const [confirming, setConfirming] = useState(false);
  const missingHistory = account === MAIN_ACCOUNT && HISTORY_IDS.some((id) => !bookings.some((booking) => booking.id === id));
  return (
    <PanelPage title="Settings" text="Saved in this browser">
      <fieldset className={p.choices}>
        <legend>Time display</legend>
        {[["12", "12-hour"], ["24", "24-hour"]].map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="hours"
              checked={settings.hours === value}
              onChange={() => {
                saveSettings({ hours: value });
                showToast(`Times now use the ${label} clock.`);
              }}
            />
            {label} <span className={p.muted}>({formatSlot(EXAMPLE, value)})</span>
          </label>
        ))}
      </fieldset>
      <h2>Demo data</h2>
      <fieldset className={p.choices}>
        <legend>Demo account</legend>
        {ACCOUNTS.map(([id, label, text]) => (
          <label key={id}>
            <input
              type="radio"
              name="account"
              checked={account === id}
              onChange={() => {
                switchAccount(id);
                showToast(`${label} opened. The other account keeps its data.`);
              }}
            />
            {label} <span className={p.muted}>({text})</span>
          </label>
        ))}
      </fieldset>
      {missingHistory && (
        <>
          <p className={p.muted}>Add sample bookings from October to December 28, so that Earnings has a history. Nothing you saved changes.</p>
          <button
            type="button"
            className={p.secondary}
            onClick={() => {
              addSampleHistory();
              showToast("Sample earnings added.");
            }}
          >
            Add sample earnings
          </button>
        </>
      )}
      <p className={p.muted}>Return this account's services, schedule, bookings and profile to their original state.</p>
      <button type="button" className={p.danger} onClick={() => setConfirming(true)}>Restore demo data</button>
      {confirming && (
        <ConfirmModal
          title="Restore demo data"
          icon="restore"
          action="Restore"
          danger
          onClose={() => setConfirming(false)}
          onConfirm={async () => {
            setConfirming(false);
            await restoreDemo();
            showToast("Demo data restored.");
          }}
        >
          <p>This removes every change you made to this demo account, including uploaded photos. Admin data is not affected.</p>
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
