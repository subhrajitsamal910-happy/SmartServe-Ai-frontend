import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { indiaDay } from "../data/providerData";
import { getLoadedSample, loadSampleReport } from "../services/reportService";
import { buildOverview, buildRevenue, buildSharedReport, readRange } from "../utils/reportMetrics";
import { useDashboard } from "./useDashboard";
import useNow from "./useNow";

/**
 * The report shown on /admin/reports. The page, the header search and the detail
 * panels all call this hook, so they always describe the same data.
 * URL: ?range=7d|30d|3m|1y and ?source=sample for the supplied example report.
 */
export default function useReports() {
  const { data } = useDashboard();
  const [params, setParams] = useSearchParams();
  const clock = useNow();
  const mode = params.get("source") === "sample" ? "sample" : "shared";
  const range = readRange(params.get("range"));

  const [sample, setSample] = useState(getLoadedSample);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const needsSample = mode === "sample" && !sample;
  useEffect(() => {
    if (!needsSample) return undefined;
    let active = true;
    loadSampleReport().then(
      (report) => active && setSample(report),
      () => active && setError(true),
    );
    return () => {
      active = false;
    };
  }, [needsSample, attempt]);

  const today = indiaDay(clock);
  const shared = useMemo(() => buildSharedReport(data, today), [data, today]);
  const report = mode === "sample" ? sample : shared;
  const overview = useMemo(() => report && buildOverview(report, range), [report, range]);
  const revenue = useMemo(() => report && buildRevenue(report), [report]);

  const setParam = useCallback(
    (key, value) => {
      const next = new URLSearchParams(params);
      if (value) next.set(key, value);
      else next.delete(key);
      setParams(next, { preventScrollReset: true });
    },
    [params, setParams],
  );

  return {
    report,
    overview,
    revenue,
    mode,
    range,
    now: report?.now ?? clock, // the example is a snapshot, so its times are relative to that moment
    error,
    retry: () => {
      setError(false);
      setAttempt((count) => count + 1);
    },
    setRange: (key) => setParam("range", key),
    setSource: (source) => setParam("source", source === "sample" ? "sample" : ""),
  };
}
