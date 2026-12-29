import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { readFilters } from "../utils/complaints";

/** Complaint list state from the URL, and a function that changes parts of it. */
export default function useComplaintFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);

  /** Empty values are removed. Any filter change returns to page 1. */
  const update = useCallback(
    (changes, options) => {
      const next = new URLSearchParams(params);
      if ("q" in changes || "status" in changes || "category" in changes) next.delete("page");
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      setParams(next, options);
    },
    [params, setParams],
  );

  return { filters, viewId: params.get("view"), update };
}
