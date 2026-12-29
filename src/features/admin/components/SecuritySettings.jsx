import { useDashboard } from "../hooks/useDashboard";
import CardHeader from "./CardHeader";
import Icon from "./Icon";
import Switch from "./Switch";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

export default function SecuritySettings() {
  const { data, run, openPanel } = useDashboard();
  const { twoFactor, emailNotifications } = data.preferences;

  return (
    <section className={`${s.card} ${p.security}`}>
      <CardHeader icon="shield" title="Security Settings" />
      <ul className={p.securityRows}>
        <li>
          <Icon name="lock" />
          <span>Change Password</span>
          <button
            type="button"
            className={p.changePill}
            aria-label="Change password (demo)"
            onClick={() => openPanel({ type: "password" })}
          >
            Change
          </button>
        </li>
        <li>
          <Icon name="shield" />
          <span id="two-factor-label">
            Two-Factor Authentication
            <small>Demo only, no account protection</small>
          </span>
          {/* Controlled: it moves only after the dialog is confirmed. */}
          <Switch
            aria-labelledby="two-factor-label"
            checked={twoFactor}
            onChange={() => openPanel({ type: "twoFactor", enable: !twoFactor })}
          />
        </li>
        <li>
          <Icon name="mail" />
          <span id="email-label">
            Email Notifications
            <small>Demo only, no emails are sent</small>
          </span>
          <Switch
            aria-labelledby="email-label"
            checked={emailNotifications}
            onChange={(event) => {
              const enabled = event.target.checked;
              run(
                (api) => api.updatePreference("emailNotifications", enabled),
                `Email notification preference turned ${enabled ? "on" : "off"}.`,
              );
            }}
          />
        </li>
      </ul>
    </section>
  );
}
