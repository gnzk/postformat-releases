// src/renderer/src/components/Logo.tsx
var sizes = {
  sm: "h-9 w-9 rounded-token-sm",
  md: "h-12 w-12 rounded-token",
  lg: "h-20 w-20 rounded-token-lg",
};
function LogoMark({ size = "md", className, withSpark = true }) {
  const gradientId = `pf-logo-${(0, import_react.useId)().replace(/[:]/g, "")}`;
  const { preset } = useTheme();
  const seasonal = seasonalContentFor(preset.id);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: cn(
      "relative grid place-items-center border border-primary/30 bg-primary/10 shadow-token-glow",
      sizes[size],
      className,
    ),
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
        viewBox: "0 0 64 64",
        role: "img",
        "aria-label": `Logo ${brand.name}`,
        className: cn(
          size === "lg" ? "h-12 w-12" : size === "md" ? "h-7 w-7" : "h-5 w-5",
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", {
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "linearGradient",
              {
                id: gradientId,
                x1: "8",
                y1: "8",
                x2: "56",
                y2: "56",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                    offset: "0%",
                    stopColor: "rgb(var(--pf-primary-rgb))",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                    offset: "100%",
                    stopColor: "rgb(var(--pf-secondary-rgb))",
                  }),
                ],
              },
            ),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
            d: "M20 12h17.5C46.4 12 53 18.2 53 27.1c0 8.8-6.6 15.1-15.5 15.1H32V52H20V12Zm12 10v10.3h4.7c3.4 0 5.3-1.9 5.3-5.2 0-3.3-1.9-5.1-5.3-5.1H32Z",
            fill: `url(#${gradientId})`,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
            d: "M12 43.5 18.5 38l4.2 4.2L16.2 48.7 12 43.5Z",
            fill: "rgb(var(--pf-accent-rgb))",
          }),
        ],
      }),
      withSpark && !seasonal
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "absolute -right-1.5 -top-1.5 h-2.5 w-2.5 rounded-full bg-accent shadow-token-glow",
          })
        : null,
      seasonal
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonalAccessory, {
            season: seasonal.id,
            size: size === "lg" ? 42 : size === "md" ? 30 : 24,
            className:
              seasonal.id === "christmas"
                ? "-right-3 -top-5"
                : "-right-2 -bottom-2",
          })
        : null,
    ],
  });
}
