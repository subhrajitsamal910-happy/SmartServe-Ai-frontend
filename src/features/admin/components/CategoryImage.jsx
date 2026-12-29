import { useState } from "react";
import useCategoryImage from "../hooks/useCategoryImage";
import Icon from "./Icon";
import c from "../styles/AdminServiceCategories.module.css";

/** A category's picture, or a neutral placeholder. The name always stands next to it. */
export default function CategoryImage({ category, className }) {
  const src = useCategoryImage(category);
  const [failedSrc, setFailedSrc] = useState("");
  if (!src || src === failedSrc) {
    return <span className={`${className} ${c.placeholder}`} aria-hidden="true"><Icon name="grid" size={18} /></span>;
  }
  return <img src={src} alt="" className={className} onError={() => setFailedSrc(src)} />;
}
