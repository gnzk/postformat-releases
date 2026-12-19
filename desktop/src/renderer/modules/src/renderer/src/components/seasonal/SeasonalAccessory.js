// src/renderer/src/components/seasonal/SeasonalAccessory.tsx
function SeasonalAccessory({ season, size = 28, className }) {
  if (!season) return null;
  const christmas = season === "christmas";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
    "aria-hidden": "true",
    "data-testid": christmas
      ? "seasonal-accessory-santa-hat"
      : "seasonal-accessory-pumpkin",
    className: cn("pointer-events-none absolute z-20 block", className),
    style: {
      width: size,
      height: christmas ? Math.round(size * 0.75) : size,
      filter: "drop-shadow(0 2px 3px rgb(0 0 0 / 0.35))",
    },
    children: christmas
      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SantaHatIcon, {
          className: "h-full w-full",
        })
      : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PumpkinIcon, {
          className: "h-full w-full",
        }),
  });
}
