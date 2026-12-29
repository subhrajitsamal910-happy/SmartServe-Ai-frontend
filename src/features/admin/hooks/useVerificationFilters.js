import { useCallback, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { QUEUES } from "../utils/verification";

const FILTERS = ["status", "category", "from", "to", "sort"];
const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") && !Number.isNaN(Date.parse(value));

/**
 * Verification queue state. Filters live in the URL. As on the provider list,
 * the search text stays in the history entry, where ProviderSearch writes it.
 */
export default function useVerificationFilters() {
  const [params, setParams] = useSearchParams();
  const query = useLocation().state?.providerQuery ?? "";

  const filters = useMemo(() => {
    const status = params.get("status");
    const from = isDay(params.get("from")) ? params.get("from") : "";
    const to = isDay(params.get("to")) ? params.get("to") : "";
    const reversed = from && to && from > to; // only possible in an edited link
    return {
      query,
      status: QUEUES.includes(status) ? status : "Pending",
      category: params.get("category") ?? "",
      from: reversed ? "" : from,
      to: reversed ? "" : to,
      sort: params.get("sort") === "oldest" ? "oldest" : "newest",
      page: Math.max(1, Number.parseInt(params.get("page"), 10) || 1),
    };
  }, [params, query]);

  /** Empty values are removed. Any filter change returns to page 1. */
  const update = useCallback(
    ({ query: nextQuery = query, ...changes }, options) => {
      const next = new URLSearchParams(params);
      if (nextQuery !== query || FILTERS.some((key) => key in changes)) next.delete("page");
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      setParams(next, { preventScrollReset: true, ...options, state: { providerQuery: nextQuery } });
    },
    [params, query, setParams],
  );

  return { filters, viewId: params.get("view"), file: params.get("file"), update };
}
