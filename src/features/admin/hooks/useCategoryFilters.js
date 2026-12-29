import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CATEGORY_STATUSES } from "../utils/categories";

const FILTERS = ["q", "status"];

/** Category list state, kept in the URL so reload, Back and Forward restore it. */
export default function useCategoryFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(() => {
    const status = params.get("status");
    return {
      query: params.get("q") ?? "",
      status: CATEGORY_STATUSES.includes(status) ? status : "",
      page: Math.max(1, Number.parseInt(params.get("page"), 10) || 1),
    };
  }, [params]);

  /** Empty values are removed. A filter change returns to page 1; other parameters stay. */
  const update = useCallback(
    (changes, options) => {
      const next = new URLSearchParams(params);
      if (FILTERS.some((key) => key in changes)) next.delete("page");
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      setParams(next, { preventScrollReset: true, ...options });
    },
    [params, setParams],
  );

  return { filters, viewId: params.get("view"), update };
}
