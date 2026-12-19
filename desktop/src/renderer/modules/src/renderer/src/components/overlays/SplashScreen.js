// src/renderer/src/components/overlays/SplashScreen.tsx
function SplashScreen({ onFinished }) {
  const { preset, reducedMotion } = useTheme();
  const seasonal = seasonalContentFor(preset.id);
  const [leaving, setLeaving] = (0, import_react.useState)(false);
  const duration = reducedMotion ? 150 : 700;
  (0, import_react.useEffect)(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), duration);
    const doneTimer = window.setTimeout(onFinished, duration + 180);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [duration, onFinished]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    "data-testid": "splash-screen",
    className: `pf-splash ${leaving ? "pf-splash-leaving" : ""}`,
    "aria-label": `Abrindo ${brand.name}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonalThemeLayer, {
        variant: "splash",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "pf-splash-glow",
        "aria-hidden": "true",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "relative z-10 flex flex-col items-center text-center",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "relative",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faisca, {
                state: "happy",
                color: brand.mascot.defaultColor,
                size: 112,
                animated: !reducedMotion,
                label: `${brand.mascot.defaultName}, mascote do ${brand.name}`,
              }),
              seasonal
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    SeasonalAccessory,
                    {
                      season: seasonal.id,
                      size: seasonal.id === "christmas" ? 46 : 40,
                      className:
                        seasonal.id === "christmas"
                          ? "-right-6 -top-7"
                          : "-right-5 -bottom-1",
                    },
                  )
                : null,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className:
              "mt-6 font-mono text-[10px] uppercase tracking-[0.32em] text-secondary",
            children: seasonal
              ? `Edição ${seasonal.name}`
              : "Windows control center",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className:
              "mt-2 font-display text-4xl font-semibold tracking-tight text-text",
            children: brand.name,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-2 max-w-xs text-sm text-muted",
            children: brand.slogan["pt-BR"],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className:
              "mt-8 h-0.5 w-40 overflow-hidden rounded-full bg-elevated",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className:
                "pf-splash-progress h-full rounded-full bg-gradient-to-r from-primary via-secondary to-accent",
              style: { animationDuration: `${duration}ms` },
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            "data-testid": seasonal ? `seasonal-splash-${seasonal.id}` : void 0,
            className:
              "mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-muted/60",
            children: seasonal
              ? seasonal.splashLabel
              : "Verificando núcleo seguro",
          }),
        ],
      }),
    ],
  });
}
