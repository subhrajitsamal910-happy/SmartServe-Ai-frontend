import { useEffect, useState } from "react";
import gst from "../../../assets/images/verification/gst-preview.webp";
import identity from "../../../assets/images/verification/identity-preview.webp";
import license from "../../../assets/images/verification/license-preview.webp";
import { openDocument } from "../services/verificationService";
import { FILE_STATES } from "../utils/verification";
import Icon from "./Icon";
import v from "../styles/AdminProviderVerification.module.css";

// Generic pictures for demo files only. They are never shown for a file that cannot be opened.
const PLACEHOLDERS = {
  identity: { src: identity, width: 1484, height: 1060 },
  gst: { src: gst, width: 1086, height: 1448 },
  license: { src: license, width: 1482, height: 1062 },
};

/** Small button that opens exactly one file. */
export function DocumentThumb({ file, name, onOpen }) {
  const usable = file.state === "available";
  const label = usable ? file.label : `${file.label} (${FILE_STATES[file.state].label})`;
  return (
    <button type="button" className={v.thumb} title={label} aria-label={`Review ${label} for ${name}`} onClick={onOpen}>
      {usable ? <img {...PLACEHOLDERS[file.type]} alt="" loading="lazy" /> : <Icon name={file.state === "denied" ? "lock" : "alert"} size={20} />}
    </button>
  );
}

const ZOOM = { min: 50, max: 300, step: 25 };

/** Loads and shows one file. Mount it with a key per application and file, so nothing carries over. */
export function DocumentPreview({ provider, file }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ state: "loading" });
  const [zoom, setZoom] = useState(100);
  const applicationId = provider.application?.id;

  useEffect(() => {
    let current = true; // a slower answer for an earlier file is ignored
    openDocument(provider.id, applicationId, file.type).then(
      (document) => current && setResult({ state: "ready", document }),
      (error) => current && setResult({ state: error.code ?? "failed" }),
    );
    return () => {
      current = false;
    };
  }, [provider.id, applicationId, file.type, attempt]);

  const ready = result.state === "ready";
  const change = (step) => setZoom((value) => Math.min(ZOOM.max, Math.max(ZOOM.min, value + step)));

  return (
    <div className={v.preview}>
      <div className={v.previewBar}>
        <strong>{file.label}</strong>
        <div role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom out" disabled={!ready || zoom === ZOOM.min} onClick={() => change(-ZOOM.step)}>
            <Icon name="minus" size={16} />
          </button>
          <button type="button" aria-label={`Reset zoom, now ${zoom}%`} disabled={!ready || zoom === 100} onClick={() => setZoom(100)}>
            {zoom}%
          </button>
          <button type="button" aria-label="Zoom in" disabled={!ready || zoom === ZOOM.max} onClick={() => change(ZOOM.step)}>
            <Icon name="plus" size={16} />
          </button>
        </div>
      </div>
      {/* Focusable, so a zoomed picture can be scrolled with the arrow keys. */}
      <div className={v.canvas} tabIndex={0} role="region" aria-label={`${file.label} preview`}>
        {result.state === "loading" && <p role="status">Loading {file.label}…</p>}
        {ready && (
          // 100% fits the whole page in the viewer; larger sizes scroll.
          <img
            {...PLACEHOLDERS[result.document.placeholder]}
            alt={`Demo placeholder for the ${file.label} of ${provider.name}`}
            style={{ width: `${zoom}%`, height: `${zoom}%`, inset: `${Math.max(0, 50 - zoom / 2)}%` }}
            onError={() => setResult({ state: "failed" })}
          />
        )}
        {!ready && result.state !== "loading" && (
          <div className={v.fileError} role="alert">
            <Icon name={result.state === "denied" ? "lock" : "alert"} size={30} />
            <strong>{FILE_STATES[result.state].label}</strong>
            <p>{FILE_STATES[result.state].message}</p>
            {result.state !== "missing" && (
              <button
                type="button"
                onClick={() => {
                  setResult({ state: "loading" });
                  setAttempt(attempt + 1);
                }}
              >
                Try again
              </button>
            )}
          </div>
        )}
      </div>
      {ready && <p className={v.previewNote}>Demo placeholder. No real document is stored.</p>}
    </div>
  );
}
