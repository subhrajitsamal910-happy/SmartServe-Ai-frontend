import { useEffect, useRef, useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import AdminAvatar from "./AdminAvatar";
import Dialog from "./Dialog";
import Icon from "./Icon";
import s from "../styles/AdminDashboard.module.css";
import p from "../styles/AdminProfile.module.css";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export default function PhotoDialog() {
  const { photoUrl, run, reloadPhoto, showToast, closePanel } = useDashboard();
  const [draft, setDraft] = useState(null); // { file, url } waiting to be saved
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const latestUrl = useRef(null); // newest object URL, released when replaced or closed

  const releaseUrl = () => {
    if (latestUrl.current) URL.revokeObjectURL(latestUrl.current);
    latestUrl.current = null;
  };

  useEffect(() => releaseUrl, []);

  const chooseFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = ""; // lets the same file be chosen again
    if (!file) return;
    setError("");
    if (!TYPES.includes(file.type)) {
      setError("Choose a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("This image is larger than 5 MB. Choose a smaller one.");
      return;
    }
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
    } catch {
      URL.revokeObjectURL(url);
      setError("This file could not be opened as an image. Your photo has not changed.");
      return;
    }
    releaseUrl();
    latestUrl.current = url;
    setDraft({ file, url });
  };

  const apply = async (action, message) => {
    setBusy(true);
    const { persisted } = await run(action);
    await reloadPhoto();
    closePanel();
    if (persisted) showToast(message);
    else showToast(`${message} This browser could not store it, so it lasts until you reload.`, "error");
  };

  return (
    <Dialog
      title="Profile Picture"
      icon="camera"
      keepOnBackdrop
      footer={
        <>
          {photoUrl && !draft && (
            <button
              type="button"
              className={s.dangerButton}
              disabled={busy}
              onClick={() => apply((api) => api.resetPhoto(), "Default photo restored.")}
            >
              Reset to default
            </button>
          )}
          <button type="button" className={s.secondaryButton} disabled={busy} onClick={closePanel}>Cancel</button>
          <button
            type="button"
            className={s.primaryButton}
            disabled={!draft || busy}
            onClick={() => apply((api) => api.savePhoto(draft.file), "Profile photo updated.")}
          >
            {busy ? "Saving..." : "Save Photo"}
          </button>
        </>
      }
    >
      <div className={p.photoDialog}>
        <AdminAvatar src={draft?.url} alt={draft ? "Preview of the new photo" : "Current photo"} />
        <p role="status">{draft ? "Preview. Save to use this photo." : "Current photo"}</p>
        <button type="button" className={s.secondaryButton} disabled={busy} onClick={() => inputRef.current.click()}>
          <Icon name="upload" size={16} /> {draft ? "Choose another" : "Choose photo"}
        </button>
        <input ref={inputRef} type="file" accept={TYPES.join(",")} hidden onChange={chooseFile} aria-label="Profile photo file" />
        <small>JPEG, PNG or WebP, up to 5 MB. It stays in this browser.</small>
        {error && <p className={s.formError} role="alert">{error}</p>}
      </div>
    </Dialog>
  );
}
