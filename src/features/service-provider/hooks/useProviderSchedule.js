import { createContext, useContext, useSyncExternalStore } from "react";
import { getSnapshot, subscribe } from "../services/providerScheduleService";

export const ProviderUiContext = createContext(null);

/** The provider's data. Every component updates when it changes, in this tab or another one. */
export const useProviderSchedule = () => useSyncExternalStore(subscribe, getSnapshot);

/** { showToast(message, tone), confirmLogout(), bookingQuery, bookingActions } of the provider layout. */
export const useProviderUi = () => useContext(ProviderUiContext);
