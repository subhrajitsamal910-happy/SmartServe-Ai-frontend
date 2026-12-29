import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROFILE_ROUTE } from "../data/navigation";
import { useDashboard } from "../hooks/useDashboard";
import useDismiss from "../hooks/useDismiss";
import { firstName } from "../utils/format";
import AdminAvatar from "./AdminAvatar";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";

const items = [
  { label: "My Profile", icon: "user", to: PROFILE_ROUTE },
  { label: "Edit Profile", icon: "edit", to: `${PROFILE_ROUTE}?edit=1` },
  { label: "Settings", icon: "settings", panel: { type: "settings" } },
  { label: "Logout", icon: "logout", panel: { type: "logout" } },
];

export default function ProfileDropdown() {
  const { data, openPanel } = useDashboard();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));

  return (
    <div className={s.menuWrap} ref={ref}>
      <button
        type="button"
        className={s.profileButton}
        aria-label={`${data.profile.name}, ${data.profile.role}. Account menu`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <AdminAvatar />
        <span className={s.profileText}>
          <strong>{firstName(data.profile.name)}</strong>
          <small>{data.profile.role}</small>
        </span>
        <Icon name="chevron" size={17} className={open ? s.flipped : s.flip} />
      </button>
      {open && (
        <div className={`${s.dropdown} ${s.profileDropdown}`}>
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setOpen(false);
                if (item.to) navigate(item.to);
                else openPanel(item.panel);
              }}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
