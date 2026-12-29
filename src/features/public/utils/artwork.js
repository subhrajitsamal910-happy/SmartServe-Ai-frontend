const ROLE_PANEL = { width: 350, height: 130 };

const percent = (value) => `${(value * 100).toFixed(2)}%`;

/**
 * Places a square picture with transparent margins inside the artwork panel, in percentages so that
 * everything scales together. `panel` is the size that the numbers are meant for, `x` is the wanted centre of the visible part (0 to 1), `height` its
 * height in that panel and `visible` its edges in the file: [left, right, top, bottom].
 * With `standing` it rests on the panel's lower edge, otherwise its centre is slightly above the middle.
 */
export function placeArtwork({ x, height, visible: [left, right, top, bottom], standing, panel = ROLE_PANEL }) {
  const size = height / (bottom - top);
  const y = standing ? 1 - (bottom * size) / panel.height : 0.48 - (((top + bottom) / 2) * size) / panel.height;
  return {
    width: percent(size / panel.width),
    height: percent(size / panel.height),
    left: percent(x - (((left + right) / 2) * size) / panel.width),
    top: percent(y),
  };
}
