import carService from "../../../assets/images/provider/active-services/car-service.webp";
import electrical from "../../../assets/images/provider/active-services/electrical.webp";
import homeCleaning from "../../../assets/images/provider/active-services/home-cleaning.webp";
import plumbing from "../../../assets/images/provider/active-services/plumbing.webp";
import useStoredImage from "./useStoredImage";

// Services store these keys, so a rename or a new build never breaks a picture.
const IMAGES = { plumbing, electrical, "home-cleaning": homeCleaning, "car-service": carService };

/** Address of a service's picture, or "" while it loads or when there is none. */
export default function useServiceImage(service) {
  const { imageId, imageKey } = service ?? {};
  const upload = useStoredImage(imageId);
  return imageId ? upload : (IMAGES[imageKey] ?? "");
}
