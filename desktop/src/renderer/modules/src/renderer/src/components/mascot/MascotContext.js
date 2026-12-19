// src/renderer/src/components/mascot/MascotContext.ts
var MascotContext = (0, import_react.createContext)(null);
function useMascot() {
  const value = (0, import_react.useContext)(MascotContext);
  if (!value)
    throw new Error("useMascot deve ser usado dentro de MascotProvider.");
  return value;
}
