// src/renderer/src/components/layout/AppBackground.tsx
function AppBackground() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "pf-app-background",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-bg-base",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-bg-grid",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-bg-orb pf-bg-orb-a",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-bg-orb pf-bg-orb-b",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-bg-orb pf-bg-orb-c",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-bg-noise",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-bg-vignette",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonalThemeLayer, {}),
    ],
  });
}
