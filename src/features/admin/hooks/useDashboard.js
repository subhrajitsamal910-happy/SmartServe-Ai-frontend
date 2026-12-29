import { createContext, useContext } from "react";

export const DashboardContext = createContext(null);

/** Dashboard data, actions, open panels and toasts. */
export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) throw new Error("useDashboard must be used inside DashboardProvider");
  return context;
}
