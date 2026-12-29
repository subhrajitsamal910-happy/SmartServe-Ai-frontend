import { useEffect, useRef, useState } from "react";

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_SIDE = 640; // enough for the details view on sharp screens
const KEEP = " Your current image has not changed.";

/** Checks the first bytes, because a renamed file can claim any type. */
export async function hasImageSignature(file, webp) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const startsWith = (signature) => signature.every((byte, index) => bytes[index] === byte);
  if (webp && startsWith([0x52, 0x49, 0x46, 0x46]) && String.fromCharCode(...bytes.slice(8)) === "WEBP") return true;
  return startsWith([0xff, 0xd8, 0xff]) || startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
}

/** Decodes the file and returns a copy that is small enough to store. */
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    if (!blob) throw new Error("The image could not be converted.");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * An image that is chosen but not saved yet. `value` is what the category
 * service expects: a Blob, null to remove the image, or undefined to keep it.
 * Pass { webp: true } to accept WebP files as well as JPG and PNG.
 */
export default function useImageDraft(savedUrl = "", { webp = false } = {}) {
  const [draft, setDraft] = useState(null); // { blob, url }, or { blob: null } after Remove
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const urlRef = useRef(null);
  const turn = useRef(0); // only the newest choice counts

  const show = (next) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = next?.url ?? null;
    setDraft(next);
  };

  useEffect(
    () => () => {
      turn.current += 1;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    },
    [],
  );

  const preview = draft ? (draft.url ?? "") : savedUrl;

  const choose = async (file) => {
    if (!file) return;
    turn.current += 1;
    const mine = turn.current;
    const suffix = preview ? KEEP : "";
    setError("");
    setBusy(true);
    let blob = null;
    let problem = "";
    try {
      if (file.size > MAX_BYTES) problem = "This image is larger than 2 MB. Choose a smaller one.";
      else if (!(await hasImageSignature(file, webp))) problem = `Choose a ${webp ? "JPG, PNG or WebP" : "JPG or PNG"} image.`;
      else blob = await shrink(file);
    } catch {
      problem = "This file is damaged and could not be opened.";
    }
    if (mine !== turn.current) return;
    setBusy(false);
    if (blob) show({ blob, url: URL.createObjectURL(blob) });
    else setError(problem + suffix);
  };

  const clear = (next) => {
    turn.current += 1;
    setBusy(false);
    setError("");
    show(next);
  };

  return {
    preview,
    error,
    busy,
    value: draft ? draft.blob : undefined,
    choose,
    remove: () => clear(savedUrl ? { blob: null } : null),
    reset: () => clear(null),
  };
}
