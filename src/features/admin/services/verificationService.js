// Access to the files of a verification application.
//
// Demo only: there are no real files, so an available file resolves to a generic
// placeholder. With a backend, this is the one place that should request a
// short-lived link or blob for an authorised reviewer.

import { FILE_STATES } from "../utils/verification";
import { getProviders } from "./dashboardService";

const fileError = (code) => Object.assign(new Error(FILE_STATES[code].message), { code });

/** Opens one file of one application. Rejects with a `code` from FILE_STATES. */
export async function openDocument(providerId, applicationId, type) {
  const provider = (await getProviders()).find((item) => item.id === providerId);
  // A resubmission has a new application ID, so an older link never shows its files.
  if (provider?.application?.id !== applicationId) throw fileError("expired");
  const state = provider.application.documents[type] ?? "missing";
  if (state !== "available") throw fileError(state);
  return { kind: "image", placeholder: type };
}
