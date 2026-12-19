// src/renderer/src/main.tsx
var container = document.getElementById("root");
if (!container) throw new Error("Elemento #root não encontrado.");
if (new URLSearchParams(window.location.search).get("overlay") === "1") {
  document.documentElement.classList.add("pf-overlay-mode");
  document.body.classList.add("pf-overlay-mode");
}
(0, import_client.createRoot)(container).render(
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.StrictMode, {
    children: (0, import_jsx_runtime.jsx)(AppRecoveryBoundary, { children: (0, import_jsx_runtime.jsx)(App, {}) }),
  }),
);
