import { useCallback, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { PROVIDER_STATUSES, SORT_OPTIONS } from "../utils/providers";

const FILTERS = ["query", "status", "category", "sort"];

/**
 * Provider list state. Filters live in the URL. The search text can be an email
 * or phone number, so it is kept in the history entry instead of the address.
 */
export default function useProviderFilters() {
  const [params, setParams] = useSearchParams();
  const query = useLocation().state?.providerQuery ?? "";

  const filters = useMemo(() => {
    const status = params.get("status");
    const sort = params.get("sort");
    return {
      query,
      status: PROVIDER_STATUSES.includes(status) ? status : "",
      category: params.get("category") ?? "",
      sort: SORT_OPTIONS.some((option) => option.value === sort) ? sort : "newest",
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

  return { filters, viewId: params.get("view"), update };
}
