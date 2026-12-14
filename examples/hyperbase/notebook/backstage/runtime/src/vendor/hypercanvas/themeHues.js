const THEME_HUE_BASE = 295;
const DEFAULT_THEME_HUES = {
  purple: { label: "Purple", hue: THEME_HUE_BASE },
  orange: { label: "Orange", hue: 55 },
  blue: { label: "Blue", hue: 250 },
  gray: { label: "Gray", hue: 255, chromaScale: 0.35 },
  contrast: { label: "Contrast", hue: 255, chromaScale: 0.2, contrast: true }
};
function knownThemeHue(value) {
  if (value === "slate") return "gray";
  if (typeof value === "string" && Object.hasOwn(DEFAULT_THEME_HUES, value)) return value;
}
function resolveThemeHue(theming) {
  const config = theming !== null && typeof theming === "object" ? theming : {};
  if (config.hue !== void 0) return knownThemeHue(config.hue) ?? "purple";
  if (config.hueByMode && typeof config.hueByMode === "object") {
    const { light, dark } = config.hueByMode;
    return knownThemeHue(light) ?? knownThemeHue(dark) ?? "purple";
  }
  return "purple";
}
function themeHueVariables(theming) {
  const selected = resolveThemeHue(theming);
  const definition = DEFAULT_THEME_HUES[selected];
  const hue = String(definition.hue);
  const chroma = String(definition.chromaScale ?? 1);
  const contrast = themeHueContrast(theming) ? "1" : "0";
  return {
    "--ds-theme-hue-light": hue,
    "--ds-theme-hue-dark": hue,
    "--ds-theme-hue-chroma-light": chroma,
    "--ds-theme-hue-chroma-dark": chroma,
    "--ds-theme-hue-contrast-light": contrast,
    "--ds-theme-hue-contrast-dark": contrast
  };
}
function themeHueContrast(theming) {
  if (theming && typeof theming === "object" && "highContrast" in theming && typeof theming.highContrast === "boolean") return theming.highContrast;
  const selected = resolveThemeHue(theming);
  const hue = selected === "contrast" ? "gray" : selected;
  const preferences = theming && typeof theming === "object" && "contrastByHue" in theming ? theming.contrastByHue : null;
  if (preferences && typeof preferences === "object" && Object.hasOwn(preferences, hue)) {
    const value = preferences[hue];
    if (typeof value === "boolean") return value;
  }
  return selected === "contrast";
}
export {
  DEFAULT_THEME_HUES,
  THEME_HUE_BASE,
  resolveThemeHue,
  themeHueContrast,
  themeHueVariables
};
