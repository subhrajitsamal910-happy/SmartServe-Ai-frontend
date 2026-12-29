import { useEffect, useState } from "react";
import acRepair from "../../../assets/images/service-categories/ac-repair.webp";
import carServices from "../../../assets/images/service-categories/car-services.webp";
import catering from "../../../assets/images/service-categories/catering.webp";
import electrical from "../../../assets/images/service-categories/electrical.webp";
import homeCleaning from "../../../assets/images/service-categories/home-cleaning.webp";
import painting from "../../../assets/images/service-categories/painting.webp";
import petCare from "../../../assets/images/service-categories/pet-care.webp";
import plumbing from "../../../assets/images/service-categories/plumbing.webp";
import { getCategoryImage } from "../services/categoryImageService";

// Categories store these keys, so a rename or a new build never breaks a picture.
const IMAGES = {
  plumbing,
  electrical,
  painting,
  catering,
  "home-cleaning": homeCleaning,
  "car-services": carServices,
  "pet-care": petCare,
  "ac-repair": acRepair,
};

/** Address of a category's picture, or "" while it loads or when there is none. */
export default function useCategoryImage(category) {
  const { imageId, imageKey } = category ?? {};
  const [upload, setUpload] = useState({ id: "", url: "" });

  useEffect(() => {
    if (!imageId) return undefined;
    let url = "";
    let active = true;
    getCategoryImage(imageId).then((blob) => {
      if (!active || !blob) return;
      url = URL.createObjectURL(blob);
      setUpload({ id: imageId, url });
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageId]);

  if (imageId) return upload.id === imageId ? upload.url : "";
  return IMAGES[imageKey] ?? "";
}
