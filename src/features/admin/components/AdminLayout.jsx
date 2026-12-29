import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { useDashboard } from "../hooks/useDashboard";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import DashboardProvider from "./DashboardProvider";
import PanelHost from "./PanelHost";
import s from "../styles/AdminDashboard.module.css";

function Shell() {
  const { data, loadError, refresh } = useDashboard();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const [menuOpen, setMenuOpen] = useState(false);

  const scrolledPath = useRef(pathname);
  useEffect(() => {
    // Filters change the URL without changing the page, so they never scroll.
    if (scrolledPath.current === pathname) return;
    scrolledPath.current = pathname;
    // Back and Forward keep the scroll position the browser restores.
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  if (!data) {
    return (
      <div className={`${s.shell} ${s.loading}`} role="status">
        {loadError || "Loading dashboard..."}
        {loadError && <button type="button" className={s.primaryButton} onClick={refresh}>Try again</button>}
      </div>
    );
  }

  return (
    <div className={s.shell}>
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className={s.main}>
        <AdminHeader menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(!menuOpen)} />
        <main className={s.content}>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <PanelHost />
    </div>
  );
}

/** Sidebar, header and shared data for every admin page. */
export default function AdminLayout() {
  return (
    <DashboardProvider>
      <Shell />
    </DashboardProvider>
  );
}
