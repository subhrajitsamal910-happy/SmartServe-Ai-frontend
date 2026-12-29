// Demo applications for Provider Verification. No real files or identity details exist here.

import { indiaDay } from "./providerData";

/** The files an application needs. The profile photo is shown beside the name instead of in the file list. */
export const DOCUMENT_TYPES = [
  { type: "identity", label: "Aadhaar Card" },
  { type: "gst", label: "GST Certificate" },
  { type: "license", label: "Business License" },
];

export const REQUIRED_LABELS = [...DOCUMENT_TYPES.map((item) => item.label), "Profile Photo"];

const MINUTE = 60_000;
const LAST_SAMPLE_ID = 1240;

// Submission times that are fixed, by portrait key.
const FIXED_TIMES = { amit: "2026-12-28T10:24:00+05:30", rohitMehta: "2026-12-27T14:30:00+05:30" };

// A few pending samples have a file that cannot be opened, to show how each case is handled.
const FILE_PROBLEMS = { 5: { gst: "missing" }, 7: { license: "expired" }, 8: { identity: "denied" }, 10: { gst: "unsupported" } };

export const applicationId = (providerId, revision = 1) => `APP-${providerId}-${revision}`;

/** An application without files, for a provider who was entered by an administrator. */
export const adminApplication = (providerId, submittedAt) => ({
  id: applicationId(providerId),
  submittedAt,
  source: "admin",
  documents: {},
});

/** One-time addition of application details. Statuses, names and totals never change. */
export function addApplications(state) {
  let pending = 0;
  state.providers.forEach((provider, index) => {
    if (provider.application) return;
    const number = /^PR(\d+)$/.exec(provider.id)?.[1];
    const day = provider.joinedOn && Date.parse(`${provider.joinedOn}T09:00:00+05:30`);
    const submittedAt = FIXED_TIMES[provider.portrait] ?? (day ? new Date(day + ((index * 37) % 540) * MINUTE).toISOString() : null);

    if (Number(number) > LAST_SAMPLE_ID) {
      provider.application = adminApplication(provider.id, submittedAt);
      return;
    }
    const problems = provider.status === "Pending" ? FILE_PROBLEMS[pending++ % 12] : undefined;
    provider.application = {
      id: applicationId(provider.id),
      submittedAt: submittedAt && new Date(submittedAt).toISOString(),
      documents: { identity: "available", gst: "available", license: "available", ...(provider.portrait ? {} : problems) },
    };
  });
  state.applicationsVersion = 1;
  return state;
}

/** Calendar day in India on which an application was submitted. */
export const submittedDay = (provider) => {
  const time = Date.parse(provider.application?.submittedAt);
  return Number.isNaN(time) ? "" : indiaDay(time);
};
