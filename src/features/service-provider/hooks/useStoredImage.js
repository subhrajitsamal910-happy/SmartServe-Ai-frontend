import { useEffect, useState } from "react";
import { getImage } from "../services/providerImageService";

/** Address of an uploaded picture, or "" while it loads or when it is missing. */
export default function useStoredImage(imageId) {
  const [upload, setUpload] = useState({ id: "", url: "" });

  useEffect(() => {
    if (!imageId) return undefined;
    let url = "";
    let active = true;
    getImage(imageId).then((blob) => {
      if (!active || !blob) return;
      url = URL.createObjectURL(blob);
      setUpload({ id: imageId, url });
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageId]);

  return imageId && upload.id === imageId ? upload.url : "";
}
