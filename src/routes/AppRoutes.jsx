import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import Login from "../features/auth/Login";
import Register from "../features/auth/Register";
import ForgotPassword from "../features/auth/ForgotPassword";
import ResetPassword from "../features/auth/ResetPassword";
import PasswordResetSuccess from "../features/auth/PasswordResetSuccess";

import HomePage from "../features/public/pages/HomePage";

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

const RoleSelectionPage = lazy(() => import("../features/public/pages/RoleSelectionPage"));
const ServicesPage = lazy(() => import("../features/public/pages/ServicesPage"));

// Loaded on demand so the provider and admin areas are not downloaded by other pages.
const ProviderLayout = lazy(() => import("../features/service-provider/components/ProviderLayout"));
const ProviderDashboard = lazy(() => import("../features/service-provider/pages/ProviderDashboard"));
const ProviderProfile = lazy(() => import("../features/service-provider/pages/ProviderProfile"));
const ProviderServices = lazy(() => import("../features/service-provider/pages/ProviderServices"));
const ProviderBookings = lazy(() => import("../features/service-provider/pages/ProviderBookings"));
const ActiveServices = lazy(() => import("../features/service-provider/pages/ActiveServices"));
const ProviderEarnings = lazy(() => import("../features/service-provider/pages/ProviderEarnings"));
const ProviderReviews = lazy(() => import("../features/service-provider/pages/ProviderReviews"));
const ProviderNotifications = lazy(() => import("../features/service-provider/pages/ProviderNotifications"));
const ProviderSettings = lazy(() => import("../features/service-provider/pages/ProviderSettings"));

const AdminLayout = lazy(() => import("../features/admin/components/AdminLayout"));
const AdminDashboard = lazy(() => import("../features/admin/pages/AdminDashboard"));
const AdminProfile = lazy(() => import("../features/admin/pages/AdminProfile"));
const AdminComplaints = lazy(() => import("../features/admin/pages/AdminComplaints"));
const AdminPayments = lazy(() =>import("../features/admin/pages/AdminPayments"));
const AdminProviderVerification = lazy(() => import("../features/admin/pages/AdminProviderVerification"));
const AdminProviders = lazy(() => import("../features/admin/pages/AdminProviders"));
const AdminServiceCategories = lazy(() => import("../features/admin/pages/AdminServiceCategories"));
const AdminReports = lazy(() => import("../features/admin/pages/AdminReports"));

/** Earlier addresses of the provider's bookings. Filters in the address are kept. */
function OldBookingsRoute() {
  const { search } = useLocation();
  return <Navigate to={{ pathname: "/service-provider/booking-management", search }} replace />;
}

/** The customer pages link here. Their search and category are kept. */
function BrowseServicesRoute() {
  const { search } = useLocation();
  return <Navigate to={{ pathname: "/services", search }} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      {/* Authentication Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/password-reset-success"
        element={<PasswordResetSuccess />}
      />

      {/* Role Selection */}
      <Route element={<Suspense fallback={null}><Outlet /></Suspense>}>
        <Route path="/choose-role" element={<RoleSelectionPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/provider/login" element={<Navigate to="/login?role=provider" replace />} />
        <Route path="/admin/login" element={<Navigate to="/login?role=admin" replace />} />
      </Route>
      <Route path="/customer/browse-services" element={<BrowseServicesRoute />} />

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

      {/* Service Provider Workspace */}
      <Route
        element={
          <Suspense fallback={null}>
            <ProviderLayout />
          </Suspense>
        }
      >
        <Route path="/service-provider/dashboard" element={<ProviderDashboard />} />
        <Route path="/service-provider/profile" element={<ProviderProfile />} />
        <Route path="/service-provider/my-profile" element={<Navigate to="/service-provider/profile" replace />} />
        <Route path="/service-provider/services" element={<ProviderServices />} />
        <Route path="/service-provider/booking-management" element={<ProviderBookings />} />
        <Route path="/service-provider/bookings" element={<OldBookingsRoute />} />
        <Route path="/service-provider/manage-bookings" element={<OldBookingsRoute />} />
        <Route path="/service-provider/active-services" element={<ActiveServices />} />
        <Route path="/service-provider/earnings" element={<ProviderEarnings />} />
        <Route path="/service-provider/reviews" element={<ProviderReviews />} />
        <Route path="/service-provider/notifications" element={<ProviderNotifications />} />
        <Route path="/service-provider/settings" element={<ProviderSettings />} />
      </Route>

      <Route path="/customer/dashboard" element={<CustomerDashboard />} />
      <Route path="/customer/profile" element={<MyProfile />} />
      <Route path="/customer/bookings" element={<MyBookings />} />
      <Route path="/customer/payments" element={<MyPayments />} />
      <Route path="/customer/reviews" element={<MyReviews />} />
      <Route path="/customer/support" element={<CustomerSupport />} />

      {/* Admin Pages */}
      <Route
        element={
          <Suspense fallback={null}>
            <AdminLayout />
          </Suspense>
        }
      >
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/profile" element={<AdminProfile />} />
        <Route path="/admin/complaints" element={<AdminComplaints />} />
        <Route path="/admin/providers" element={<AdminProviders />} />
        <Route path="/admin/provider-verification" element={<AdminProviderVerification />} />
        <Route path="/admin/service-categories" element={<AdminServiceCategories />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin/payments" element={<AdminPayments />}
  
  
/>
      </Route>

      {/* Redirect Unknown URLs */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
