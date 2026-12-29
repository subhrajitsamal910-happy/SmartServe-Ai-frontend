import { useDashboard } from "../hooks/useDashboard";
import Dialog from "./Dialog";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

export default function TwoFactorDialog({ enable }) {
  const { run, closePanel } = useDashboard();
  const state = enable ? "on" : "off";

  const confirm = async () => {
    await run((api) => api.updatePreference("twoFactor", enable), `Two-factor preview turned ${state}. Demo only.`);
    closePanel();
  };

  return (
    <Dialog
      title={`Turn ${state} two-factor preview?`}
      icon="shield"
      footer={
        <>
          <button type="button" className={s.secondaryButton} onClick={closePanel}>Cancel</button>
          <button type="button" className={s.primaryButton} onClick={confirm}>Turn {state} preview</button>
        </>
      }
    >
      <p className={p.demoNote}>
        <Icon name="alert" size={18} />
        <span><strong>Demo only.</strong> This changes how the switch looks. It does not protect your account or change your login.</span>
      </p>
    </Dialog>
  );
}
