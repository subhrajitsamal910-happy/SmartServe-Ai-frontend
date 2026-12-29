export const MAX_ZOOM = 3;

/**
 * Places a picture so that it always covers a frame with the given aspect ratio (width / height).
 * `x` and `y` go from 0 (left or top edge) to 1. Returns CSS percentages for the preview, the part
 * of the picture inside the frame, and how much wider and higher than the frame the picture is.
 */
export function cropGeometry({ width, height }, aspect, { zoom, x, y }) {
  const scale = Math.max(aspect / width, 1 / height) * zoom; // the frame is `aspect` wide and 1 high
  const wide = (width * scale) / aspect;
  const high = height * scale;
  const source = { width: width / wide, height: height / high };
  const percent = (value) => `${value * 100}%`;
  return {
    style: { width: percent(wide), height: percent(high), left: percent((1 - wide) * x), top: percent((1 - high) * y) },
    source: { ...source, x: (width - source.width) * x, y: (height - source.height) * y },
    spare: { x: wide - 1, y: high - 1 },
  };
}
