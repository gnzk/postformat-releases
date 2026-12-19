// src/renderer/src/theme/useTheme.ts
function useTheme() {
  const value = (0, import_react.useContext)(ThemeContext);
  if (!value)
    throw new Error("useTheme deve ser usado dentro de ThemeProvider.");
  return value;
}
