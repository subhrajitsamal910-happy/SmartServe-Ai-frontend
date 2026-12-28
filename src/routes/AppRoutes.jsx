import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../features/auth/Login";
import Register from "../features/auth/Register";
import ForgotPassword from "../features/auth/ForgotPassword";
import ResetPassword from "../features/auth/ResetPassword";
import PasswordResetSuccess from "../features/auth/PasswordResetSuccess";

import ProviderWelcome from "../features/service-provider/pages/ProviderWelcome";
import ProviderStep1 from "../features/service-provider/pages/ProviderStep1";
import ProviderStep2 from "../features/service-provider/pages/ProviderStep2";
import ProviderStep3 from "../features/service-provider/pages/ProviderStep3";
import ProviderStep4 from "../features/service-provider/pages/ProviderStep4";
import ProviderSuccess from "../features/service-provider/pages/ProviderSuccess";

import CustomerDashboard from "../features/customer/pages/CustomerDashboard";
import MyProfile from "../features/customer/pages/MyProfile";
import MyBookings from "../features/customer/pages/MyBookings";
import MyPayments from "../features/customer/pages/MyPayments";
import MyReviews from "../features/customer/pages/MyReviews";
import CustomerSupport from "../features/customer/pages/CustomerSupport";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Authentication Pages */}
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/password-reset-success"
        element={<PasswordResetSuccess />}
      />

      {/* Service Provider Pages */}
      <Route path="/service-provider" element={<ProviderWelcome />} />
      <Route
        path="/service-provider/register/step-1"
        element={<ProviderStep1 />}
      />

      <Route
        path="/service-provider/register/step-2"
        element={<ProviderStep2 />}
      />

      <Route
        path="/service-provider/register/step-3"
        element={<ProviderStep3 />}
      />

      <Route
        path="/service-provider/register/step-4"
        element={<ProviderStep4 />}
      />

      <Route
        path="/service-provider/register/step-5"
        element={<ProviderSuccess />}
      />

      <Route path="/customer/dashboard" element={<CustomerDashboard />} />
      <Route path="/customer/profile" element={<MyProfile />} />
      <Route path="/customer/bookings" element={<MyBookings />} />
      <Route path="/customer/payments" element={<MyPayments />} />
      <Route path="/customer/reviews" element={<MyReviews />} />
      <Route path="/customer/support" element={<CustomerSupport />} />

      {/* Redirect Unknown URLs */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
