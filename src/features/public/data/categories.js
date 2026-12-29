import bolt from "../../../assets/images/homepage/bolt.svg";
import broom from "../../../assets/images/homepage/broom.svg";
import car from "../../../assets/images/homepage/car.svg";
import roller from "../../../assets/images/homepage/roller.svg";
import snowflake from "../../../assets/images/homepage/snowflake.svg";
import tap from "../../../assets/images/homepage/tap.svg";
import wrench from "../../../assets/images/homepage/wrench.svg";
import { categoryLink } from "../utils/catalogue";

const category = (label, icon, tint) => ({ label, icon, tint, to: categoryLink(label) });

/** The home page's service cards. The labels are the category names of the catalogue. */
export const POPULAR_CATEGORIES = [
  category("Plumbing", wrench, "blue"),
  category("Electrical", bolt, "amber"),
  category("Home Cleaning", broom, "violet"),
  category("AC Repair", snowflake, "blue"),
  category("Painting", roller, "rose"),
  category("Car Services", car, "blue"),
];

/** Decorative tiles around the people. `x` and `y` are the centre of the tile in percent. */
export const FLOATING_ICONS = [
  { icon: tap, x: 19, y: 28 },
  { icon: bolt, x: 7, y: 58 },
  { icon: broom, x: 85, y: 33 },
  { icon: snowflake, x: 95, y: 58 },
  { icon: car, x: 90, y: 86 },
];
