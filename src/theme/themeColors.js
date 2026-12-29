// Build step (see vite.config.js) that gives every stylesheet a light and a dark theme.
// Each colour becomes light-dark(light, dark): the colour from the stylesheet for the theme it was
// designed in and a calculated one for the other theme. New pages get both themes automatically.
// To choose a colour by hand, write light-dark(...) in the stylesheet: such values are left alone.
// A rule that starts with the comment "theme: same" keeps its colours in both themes.

const COLOR = /#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|\b(?:white|black)\b(?![-\w])/gi;
const DESIGNED_DARK = /AuthNavbar\.css|[\\/]features[\\/]auth[\\/]/;

/* ---------- Colours as OKLCH: lightness 0-1, chroma, hue ---------- */

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function parse(text) {
  const value = text.toLowerCase();
  if (value === "white") return [1, 1, 1, 1];
  if (value === "black") return [0, 0, 0, 1];
  if (value[0] === "#") {
    const hex = value.length < 6 ? [...value.slice(1)].map((digit) => digit + digit).join("") : value.slice(1);
    if (hex.length !== 6 && hex.length !== 8) return null;
    const [r, g, b, a = 1] = hex.match(/../g).map((pair) => parseInt(pair, 16) / 255);
    return [r, g, b, a];
  }
  const parts = value.match(/[\d.]+%?/g);
  if (!parts || parts.length < 3 || value.includes("var(")) return null;
  const number = (part, whole) => (part.endsWith("%") ? parseFloat(part) / 100 : parseFloat(part) / whole);
  return [number(parts[0], 255), number(parts[1], 255), number(parts[2], 255), parts[3] ? number(parts[3], 1) : 1];
}

function toLch([red, green, blue]) {
  const [r, g, b] = [red, green, blue].map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, bb), h: Math.atan2(bb, a) };
}

function toCss({ l, c, h }, alpha) {
  for (let chroma = c; ; chroma *= 0.9) {
    const a = chroma * Math.cos(h);
    const b = chroma * Math.sin(h);
    const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
    if (chroma > 0.001 && rgb.some((v) => v < -0.002 || v > 1.002)) continue; // less vivid until the screen can show it
    const hex = rgb.map((v) => Math.round(gamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0")).join("");
    return `#${hex}${alpha < 1 ? Math.round(alpha * 255).toString(16).padStart(2, "0") : ""}`;
  }
}

/** Follows straight lines through [from, to] points. */
function curve(value, points) {
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (value <= x1) return y0 + ((value - x0) / (x1 - x0)) * (y1 - y0);
  }
  return points.at(-1)[1];
}

/* ---------- The other theme, by what a colour is used for ---------- */

const VIOLET = 5.05; // hue of neutral surfaces, so that they match the brand
const vivid = ({ l, c }) => c > 0.11 && l < 0.86;
const tinted = (color, l, c) => ({ l, c, h: color.c < 0.004 ? VIOLET : color.h });

const TO_DARK = {
  background(color) {
    if (color.l < 0.72 || vivid(color)) return color; // buttons, badges, overlays
    return tinted(color, curve(color.l, [[0.72, 0.37], [0.88, 0.32], [0.94, 0.28], [0.97, 0.2], [0.985, 0.215], [1, 0.24]]), Math.min(0.075, Math.max(0.028, color.c)));
  },
  text(color) {
    if (color.l > 0.78) return color;
    return { ...color, l: curve(color.l, [[0, 0.95], [0.3, 0.91], [0.5, 0.79], [0.78, 0.78]]), c: Math.min(color.c, 0.13) };
  },
  line(color) {
    if (color.l > 0.72 && !vivid(color)) return tinted(color, curve(color.l, [[0.72, 0.5], [0.9, 0.38], [1, 0.32]]), Math.min(0.06, Math.max(0.025, color.c)));
    return { ...color, l: Math.max(color.l, 0.62) };
  },
};

const TO_LIGHT = {
  background(color) {
    if (color.l > 0.42 || color.c > 0.13) return color;
    return tinted(color, curve(color.l, [[0, 0.97], [0.18, 0.97], [0.22, 1], [0.27, 0.975], [0.42, 0.93]]), Math.min(color.c, 0.02));
  },
  text(color) {
    if (color.l < 0.55) return color;
    return { ...color, l: curve(color.l, [[0.55, 0.5], [0.7, 0.47], [0.85, 0.42], [0.97, 0.24], [1, 0.22]]) };
  },
  line(color) {
    if (color.l < 0.5 && color.c < 0.13) return { ...color, l: curve(color.l, [[0, 0.92], [0.5, 0.8]]), c: Math.min(color.c, 0.03) };
    return color;
  },
};

const ROLES = [
  [/^(color|caret-color|text-decoration(-color)?|-webkit-text-(fill|stroke)-color)$/, "text"],
  [/^background(-color|-image)?$/, "background"],
  [/^(border|outline|column-rule)(-|$)/, "line"],
  [/^(fill|stroke)$/, "ink"],
];
const roleOf = (property) => ROLES.find(([pattern]) => pattern.test(property))?.[1];

function convert(color, role, designedDark) {
  const rules = designedDark ? TO_LIGHT : TO_DARK;
  if (role !== "ink") return rules[role](color);
  const surface = designedDark ? color.l < 0.42 : color.l > 0.78;
  return rules[surface ? "background" : "text"](color);
}

/** Gives every colour in a CSS value its two versions. */
export function themeValue(value, role, designedDark = false) {
  if (/light-dark\(|url\(/i.test(value)) return value;
  return value
    .replace(COLOR, (text) => {
      const rgba = parse(text);
      if (!rgba || rgba[3] === 0) return text;
      const own = toLch(rgba);
      const other = convert(own, role, designedDark);
      if (other === own) return text;
      const css = toCss(other, rgba[3]);
      return designedDark ? `light-dark(${css}, ${text})` : `light-dark(${text}, ${css})`;
    })
    // A variable can be a surface in one place and a text colour in another, so it has one version for each use.
    .replace(/var\((--[\w-]+)\)/g, (whole, name) => `var(${name}--${role}, ${whole})`);
}

/** The PostCSS plugin. */
export default function themeColors() {
  return {
    postcssPlugin: "theme-colors",
    Once(root) {
      const file = root.source?.input?.file ?? "";
      if (/node_modules|[\\/]src[\\/]theme[\\/]/.test(file)) return;
      const designedDark = DESIGNED_DARK.test(file);
      const declarations = [];
      root.walkDecls((declaration) => {
        declarations.push(declaration);
      });
      for (const declaration of declarations) {
        const { prop, value } = declaration;
        const first = declaration.parent.first;
        if (first?.type === "comment" && first.text === "theme: same") continue;
        if (prop.startsWith("--")) {
          COLOR.lastIndex = 0;
          if (!COLOR.test(value) && !/^var\(--[\w-]+\)$/.test(value.trim())) continue;
          for (const role of ["background", "text", "line", "ink"]) declaration.cloneBefore({ prop: `${prop}--${role}`, value: themeValue(value, role, designedDark) });
          continue;
        }
        const role = roleOf(prop);
        if (role) declaration.value = themeValue(value, role, designedDark);
      }
    },
  };
}
