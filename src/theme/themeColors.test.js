import assert from "node:assert/strict";
import { test } from "node:test";
import { themeValue } from "./themeColors.js";

const pair = (value) => value.match(/light-dark\((#\w+), (#\w+)\)/).slice(1);
const luminance = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);

test("dark text stays readable on dark surfaces", () => {
  for (const surface of ["#ffffff", "#f3f0ff", "#ece4ff"]) {
    for (const text of ["#101e60", "#625b7c", "#5726d4", "#067a4b", "#b4232f"]) {
      const [, dark] = pair(themeValue(surface, "background"));
      const [, ink] = pair(themeValue(text, "text"));
      assert.ok(contrast(dark, ink) >= 4.5, `${text} on ${surface}: ${contrast(dark, ink).toFixed(2)}`);
    }
  }
});

test("buttons and the text on them keep their colours", () => {
  assert.equal(themeValue("linear-gradient(90deg, #6245f6, #495af4)", "background"), "linear-gradient(90deg, #6245f6, #495af4)");
  assert.equal(themeValue("#fff", "text"), "#fff");
});

test("pages designed dark get a light version", () => {
  const [page, original] = pair(themeValue("#100d19", "background", true));
  assert.equal(original, "#100d19");
  const [ink] = pair(themeValue("#f7f3fc", "text", true));
  assert.ok(contrast(page, ink) >= 7);
});

test("other values are left alone", () => {
  for (const value of ["transparent", "url(#a)", "light-dark(#fff, #000)", "currentColor", "rgba(0, 0, 0, 0)"]) assert.equal(themeValue(value, "background"), value);
  assert.equal(themeValue("1px solid var(--border)", "line"), "1px solid var(--border--line, var(--border))");
  assert.match(themeValue("rgba(255, 255, 255, 0.5)", "background"), /^light-dark\(rgba\(255, 255, 255, 0\.5\), #\w{6}80\)$/);
});
