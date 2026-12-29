import { useId, useRef, useState } from "react";
import Icon from "../../../admin/components/Icon";
import { useProviderUi } from "../../hooks/useProviderSchedule";
import useImageCrop from "../../hooks/useImageCrop";
import { saveProfileImage } from "../../services/providerScheduleService";
import { MAX_ZOOM } from "../../utils/imageCrop";
import Modal from "../Modal";
import p from "../../styles/ProviderLayout.module.css";
import f from "../../styles/ProviderProfile.module.css";

const KINDS = {
  avatar: { title: "Profile photo", saved: "Profile photo updated.", size: { width: 480, height: 480 } },
  banner: { title: "Business banner", saved: "Business banner updated.", size: { width: 960, height: 720 } },
};

function Slider({ label, ...props }) {
  const id = useId();
  return (
    <div className={f.slider}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" step="0.01" {...props} />
    </div>
  );
}

/** Button that opens the file chooser. The saved picture changes only after Save in the preview window. */
export default function ProfileImagePicker({ kind, label, className, children }) {
  const { title, saved, size } = KINDS[kind];
  const { showToast } = useProviderUi();
  const crop = useImageCrop(size);
  const input = useRef(null);
  const drag = useRef(null); // last pointer position while dragging
  const running = useRef(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const { picture, view, geometry } = crop;

  const close = () => {
    if (running.current) return;
    setOpen(false);
    setSaveError("");
    crop.cancel();
  };

  const save = async () => {
    if (running.current) return;
    running.current = true;
    setSaving(true);
    setSaveError("");
    let problem = "";
    try {
      await saveProfileImage(kind, await crop.toBlob());
    } catch (error) {
      problem = error.message;
    }
    running.current = false;
    setSaving(false);
    if (problem) {
      setSaveError(problem);
      return;
    }
    close();
    showToast(saved);
  };

  const onDrag = (event) => {
    if (!drag.current) return;
    const frame = event.currentTarget.getBoundingClientRect();
    const { x, y } = drag.current;
    drag.current = { x: event.clientX, y: event.clientY };
    const step = (distance, length, spare) => (spare > 0.001 ? distance / (length * spare) : 0);
    crop.move((now) => ({
      x: now.x - step(event.clientX - x, frame.width, geometry.spare.x),
      y: now.y - step(event.clientY - y, frame.height, geometry.spare.y),
    }));
  };
  const stopDrag = () => {
    drag.current = null;
  };
  const error = saveError || crop.error;

  return (
    <>
      <button type="button" className={className} aria-label={label} title={label} onClick={() => input.current.click()}>{children}</button>
      <input
        ref={input}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        aria-label={`${title} file`}
        onChange={(event) => {
          const [file] = event.target.files;
          event.target.value = ""; // lets the same file be chosen again
          if (!file) return;
          setSaveError("");
          setOpen(true);
          crop.choose(file);
        }}
      />
      {open && (
        <Modal
          title={title}
          icon={kind === "avatar" ? "camera" : "image"}
          keepOnBackdrop
          onClose={close}
          footer={
            <>
              <button type="button" className={p.secondary} disabled={saving} onClick={() => input.current.click()}>{picture ? "Replace" : "Choose image"}</button>
              <button type="button" className={p.secondary} disabled={saving} onClick={close}>Cancel</button>
              <button type="button" className={p.primary} disabled={!picture || crop.busy || saving} onClick={save}>{saving ? "Saving…" : "Save"}</button>
            </>
          }
        >
          <div className={f.cropper}>
            {picture ? (
              <>
                <div
                  className={f.frame}
                  data-kind={kind}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    drag.current = { x: event.clientX, y: event.clientY };
                  }}
                  onPointerMove={onDrag}
                  onPointerUp={stopDrag}
                  onPointerCancel={stopDrag}
                >
                  <img src={picture.url} alt="Preview" draggable="false" style={geometry.style} />
                </div>
                <Slider label="Zoom" min="1" max={MAX_ZOOM} value={view.zoom} onChange={(event) => crop.move({ zoom: Number(event.target.value) })} />
                <Slider label="Left and right" min="0" max="1" value={view.x} disabled={geometry.spare.x < 0.001} onChange={(event) => crop.move({ x: Number(event.target.value) })} />
                <Slider label="Up and down" min="0" max="1" value={view.y} disabled={geometry.spare.y < 0.001} onChange={(event) => crop.move({ y: Number(event.target.value) })} />
              </>
            ) : (
              <p className={p.empty}><Icon name="image" size={34} /><br />{crop.busy ? "Checking the image…" : "Your current picture has not changed."}</p>
            )}
            {error && <p className={p.error} role="alert">{error}</p>}
            <p className={p.muted}>JPG, PNG or WebP, up to 5 MB. Drag the picture to move it.</p>
          </div>
        </Modal>
      )}
    </>
  );
}
