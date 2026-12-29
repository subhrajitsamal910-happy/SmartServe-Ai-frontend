import s from "../styles/AdminDashboard.module.css";

export default function Switch(props) {
  return <input type="checkbox" role="switch" className={s.switch} {...props} />;
}
