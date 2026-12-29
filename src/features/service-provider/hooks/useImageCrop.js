import { useEffect, useRef, useState } from "react";
import { hasImageSignature } from "../../admin/hooks/useImageDraft";
import { cropGeometry } from "../utils/imageCrop";

const MAX_BYTES = 5 * 1024 * 1024;
const MIN_SIDE = 120;
const MAX_SIDE = 8000;
const CENTER = { zoom: 1, x: 0.5, y: 0.5 };

async function open(file) {
  if (file.size > MAX_BYTES) throw new Error("This image is larger than 5 MB. Choose a smaller one.");
  if (!(await hasImageSignature(file, true))) throw new Error("Choose a JPG, PNG or WebP image.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      (await createImageBitmap(file)).close(); // unlike decode(), this also refuses incomplete files
    } catch {
      throw new Error("This file is damaged and could not be opened.");
    }
    const { naturalWidth: width, naturalHeight: height } = image;
    if (Math.min(width, height) < MIN_SIDE) throw new Error(`This image is too small. Each side needs at least ${MIN_SIDE} pixels.`);
    if (Math.max(width, height) > MAX_SIDE) throw new Error(`This image is too large. Each side can have up to ${MAX_SIDE} pixels.`);
    return { url, image, width, height };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

/** A chosen picture with its zoom and position. `size` is the { width, height } to save in pixels. */
export default function useImageCrop(size) {
  const [picture, setPicture] = useState(null);
  const [view, setView] = useState(CENTER);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const current = useRef(null);
  const turn = useRef(0); // only the newest choice counts

  const show = (next) => {
    if (current.current) URL.revokeObjectURL(current.current.url);
    current.current = next;
    setPicture(next);
    setView(CENTER);
  };

  const cancel = () => {
    turn.current += 1;
    show(null);
    setError("");
    setBusy(false);
  };

  useEffect(
    () => () => {
      turn.current += 1;
      if (current.current) URL.revokeObjectURL(current.current.url);
      current.current = null;
    },
    [],
  );

  const choose = async (file) => {
    turn.current += 1;
    const mine = turn.current;
    setBusy(true);
    setError("");
    try {
      const next = await open(file);
      if (mine === turn.current) show(next);
      else URL.revokeObjectURL(next.url);
    } catch (problem) {
      if (mine === turn.current) setError(problem.message);
    }
    if (mine === turn.current) setBusy(false);
  };

  const geometry = picture && cropGeometry(picture, size.width / size.height, view);

  /** The visible part as a WebP file of the wanted size. */
  const toBlob = async () => {
    const { source } = geometry;
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    canvas.getContext("2d").drawImage(picture.image, source.x, source.y, source.width, source.height, 0, 0, size.width, size.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.88));
    if (!blob) throw new Error("This image could not be prepared. Try another one.");
    return blob;
  };

  const move = (changes) =>
    setView((now) => {
      const next = { ...now, ...(typeof changes === "function" ? changes(now) : changes) };
      const limit = (value) => Math.min(1, Math.max(0, value));
      return { ...next, x: limit(next.x), y: limit(next.y) };
    });

  return { picture, view, geometry, error, busy, choose, cancel, move, toBlob };
}
