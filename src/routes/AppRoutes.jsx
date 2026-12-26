import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../features/auth/Login";
import Register from "../features/auth/Register";
import ForgotPassword from "../features/auth/ForgotPassword";
import ResetPassword from "../features/auth/ResetPassword";
import PasswordResetSuccess from "../features/auth/PasswordResetSuccess";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/password-reset-success"
        element={<PasswordResetSuccess />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
