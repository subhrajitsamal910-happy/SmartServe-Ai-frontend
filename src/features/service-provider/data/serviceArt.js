import bolt from "../../../assets/images/homepage/bolt.svg";
import broom from "../../../assets/images/homepage/broom.svg";
import car from "../../../assets/images/homepage/car.svg";
import roller from "../../../assets/images/homepage/roller.svg";
import tap from "../../../assets/images/homepage/tap.svg";
import wrench from "../../../assets/images/homepage/wrench.svg";

const ART = {
  Plumbing: { icon: tap },
  Cleaning: { icon: broom },
  Electrical: { icon: bolt, tint: "amber" },
  "Car Services": { icon: car },
  Painting: { icon: roller, tint: "rose" },
};

/** Coloured icon of a service category. */
export const serviceArt = (category) => ART[category] ?? { icon: wrench };
