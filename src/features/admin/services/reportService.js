import { buildSampleReport } from "../utils/reportMetrics";

let sample = null; // the built report, kept so the page, search and panels share one copy
let request = null;

export const getLoadedSample = () => sample;

/** Loads the example file on demand, so normal visits never download it. */
export function loadSampleReport() {
  request ??= import("../data/reports-demo.json").then(
    (module) => (sample = buildSampleReport(module.default)),
    (error) => {
      request = null; // allow another try
      throw error;
    },
  );
  return request;
}
