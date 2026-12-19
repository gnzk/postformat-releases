// src/renderer/src/lib/seasonalTheme.ts
var SEASONAL_THEMES = Object.freeze({
  halloween: {
    id: "halloween",
    name: "Halloween",
    splashLabel: "Acendendo as abóboras…",
    splashDetail: "Verificando o núcleo seguro",
  },
  christmas: {
    id: "christmas",
    name: "Natal",
    splashLabel: "Embrulhando o núcleo seguro…",
    splashDetail: "Preparando um início tranquilo",
  },
});
function isSeasonalThemeId(id) {
  return id === "halloween" || id === "christmas";
}
function seasonalContentFor(presetId) {
  return isSeasonalThemeId(presetId) ? SEASONAL_THEMES[presetId] : null;
}
