import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {COMPLAINTS_ROUTE, PAYMENTS_ROUTE, PROVIDER_VERIFICATION_ROUTE, PROVIDERS_ROUTE, SERVICE_CATEGORIES_ROUTE,
} from "../data/navigation";
import * as complaintService from "../services/complaintService";
import * as dashboardService from "../services/dashboardService";
import * as profileService from "../services/profileService";
import { resetDemoData } from "../services/resetDemoData";
import { DashboardContext } from "../hooks/useDashboard";

const service = { ...dashboardService, ...profileService, ...complaintService, resetDemoData };
const STORAGE_KEYS = [service.STORAGE_KEY, service.PROFILE_STORAGE_KEY, service.COMPLAINT_STORAGE_KEY];
const LOAD_ERROR = "The dashboard could not be loaded.";
const TEMPORARY = "This browser could not store it, so it lasts until you reload.";

async function loadDashboard() {
  // First: on the first visit this also updates complaint links in the dashboard data.
  const complaints = await service.getComplaints();
  const [
    stats, overview, activities, notifications, services, platformStats,
    customers, providers, bookings, payments, profile, settings, preferences, accountActivity, providerTrends, categories,
  ] = await Promise.all([
    service.getDashboardStats(),
    service.getPlatformOverview(),
    service.getRecentActivities(),
    service.getNotifications(),
    service.getTopServices(),
    service.getPlatformStats(),
    service.getCustomers(),
    service.getProviders(),
    service.getBookings(),
    service.getPayments(),
    service.getProfile(),
    service.getSettings(),
    service.getPreferences(),
    service.getAccountActivity(),
    service.getProviderTrends(),
    service.getCategories(),
  ]);
  return {
    stats, overview, activities, notifications, services, platformStats,
    customers, providers, bookings, payments, complaints, profile, settings, preferences, accountActivity,
    providerTrends, categories, temporary: service.isTemporary(),
  };
}

export default function DashboardProvider({ children }) {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [panels, setPanels] = useState([]); // last item is visible, earlier ones are "Back" targets
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const [photoUrl, setPhotoUrl] = useState(null); // null shows the default picture
  const photoUrlRef = useRef(null);

  // Any navigation, including Back, closes whatever panel was open.
  const { key: locationKey } = useLocation();
  const [panelsKey, setPanelsKey] = useState(locationKey);
  if (panelsKey !== locationKey) {
    setPanelsKey(locationKey);
    setPanels([]);
  }

  const refresh = useCallback(async () => {
    try {
      setData(await loadDashboard());
      setLoadError("");
    } catch {
      setLoadError(LOAD_ERROR);
    }
  }, []);

  /** Shows the stored photo and releases the previous object URL. */
  const reloadPhoto = useCallback(async () => {
    const photo = await service.getPhoto();
    const previous = photoUrlRef.current;
    photoUrlRef.current = photo && URL.createObjectURL(photo);
    setPhotoUrl(photoUrlRef.current);
    if (previous) URL.revokeObjectURL(previous);
  }, []);

  useEffect(() => {
    reloadPhoto();
    return () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    };
  }, [reloadPhoto]);

  useEffect(() => {
    loadDashboard().then(setData, () => setLoadError(LOAD_ERROR));
    // Keep a second open tab in step with this one.
    const onStorage = (event) => {
      if (STORAGE_KEYS.includes(event.key)) refresh();
      if (event.key === service.PROFILE_STORAGE_KEY) reloadPhoto();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh, reloadPhoto]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, tone = "success", link) => {
      toastId.current += 1;
      const id = toastId.current;
      setToasts((current) => [...current.slice(-2), { id, message, tone, link }]);
      setTimeout(() => dismissToast(id), link ? 9000 : 4000);
    },
    [dismissToast],
  );

  /**
   * Runs a service write, then reloads so that every widget stays in sync.
   * `linkFor` may return { label, ref } to offer the saved record in the toast.
   */
  const run = useCallback(
    async (action, message, linkFor) => {
      const result = await action(service);
      await refresh();
      const successMessage = typeof message === "function" ? message(result) : message;
      if (successMessage) {
        const temporary = service.isTemporary();
        showToast(temporary ? `${successMessage} ${TEMPORARY}` : successMessage, temporary ? "error" : "success", linkFor?.(result));
      }
      return result;
    },
    [refresh, showToast],
  );

  const openPanel = useCallback((panel) => setPanels([panel]), []);
  const pushPanel = useCallback((panel) => setPanels((current) => [...current, panel]), []);
  const backPanel = useCallback(() => setPanels((current) => current.slice(0, -1)), []);
  const closePanel = useCallback(() => setPanels([]), []);

  /** Opens the record behind an activity, notification or search result. */
  const navigate = useNavigate();
  const openRecord = useCallback(
  ({ entity, id }) => {
    if (entity === "complaints") {
      navigate(
        `${COMPLAINTS_ROUTE}?view=${encodeURIComponent(id)}`
      );
    } else if (entity === "payments") {
      navigate(
        `${PAYMENTS_ROUTE}?view=${encodeURIComponent(id)}`
      );
    } else if (entity === "applications") {
      navigate(
        `${PROVIDER_VERIFICATION_ROUTE}?view=${encodeURIComponent(id)}`
      );
    } else if (entity === "providers") {
      navigate(
        `${PROVIDERS_ROUTE}?view=${encodeURIComponent(id)}`
      );
    } else if (entity === "categories") {
      navigate(
        `${SERVICE_CATEGORIES_ROUTE}?view=${encodeURIComponent(id)}`
      );
    } else {
      pushPanel({
        type: "record",
        entity,
        id,
      });
    }
  },
  [navigate, pushPanel],
);

  const value = useMemo(
    () => ({
      data, loadError, refresh, run,
      panels, openPanel, pushPanel, backPanel, closePanel, openRecord,
      toasts, showToast, dismissToast,
      photoUrl, reloadPhoto,
    }),
    [data, loadError, refresh, run, panels, openPanel, pushPanel, backPanel, closePanel, openRecord, toasts, showToast, dismissToast, photoUrl, reloadPhoto],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}
