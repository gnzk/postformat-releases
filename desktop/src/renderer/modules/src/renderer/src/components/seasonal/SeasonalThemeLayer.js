// src/renderer/src/components/seasonal/SeasonalThemeLayer.tsx
var PUMPKINS = [
  {
    style: {
      left: "28%",
      bottom: "10%",
      width: 64,
      height: 64,
      opacity: 0.4,
    },
    delay: "0s",
  },
  {
    style: {
      right: "32%",
      top: "58%",
      width: 50,
      height: 50,
      opacity: 0.34,
    },
    delay: "1.4s",
  },
  {
    style: {
      left: "46%",
      top: "30%",
      width: 36,
      height: 36,
      opacity: 0.28,
    },
    delay: "2.2s",
  },
];
var BATS = [
  {
    style: {
      left: "34%",
      top: "42%",
      width: 32,
      height: 16,
      opacity: 0.4,
    },
    delay: "0s",
  },
  {
    style: {
      right: "28%",
      top: "35%",
      width: 24,
      height: 12,
      opacity: 0.35,
    },
    delay: "1.4s",
  },
  {
    style: {
      left: "55%",
      top: "22%",
      width: 20,
      height: 10,
      opacity: 0.3,
    },
    delay: "2.2s",
  },
];
var SNOWFLAKES = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 37 + 9) % 100}%`,
  top: `${(index * 19 + 4) % 100}%`,
  duration: `${7 + (index % 6)}s`,
  delay: `-${((index * 7) % 28) / 28 * (7 + (index % 6))}s`,
  size: 4 + (index % 4),
  opacity: 0.32 + (index % 4) * 0.13,
}));
function SeasonalThemeLayer({ variant = "app" }) {
  const { preset, reducedMotion, animatedBackground } = useTheme();
  const seasonal = seasonalContentFor(preset.id);
  if (!seasonal) return null;
  const animated = !reducedMotion && animatedBackground;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    "aria-hidden": "true",
    "data-testid": `seasonal-layer-${seasonal.id}`,
    className: cn(
      "pf-seasonal-layer",
      variant === "splash" && "pf-seasonal-layer-splash",
      animated && "pf-seasonal-animated",
    ),
    children:
      seasonal.id === "halloween"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            import_jsx_runtime.Fragment,
            {
              children: [
                PUMPKINS.map((pumpkin, index) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "span",
                    {
                      className: "pf-seasonal-pumpkin",
                      style: {
                        ...pumpkin.style,
                        animationDelay: animated ? pumpkin.delay : void 0,
                      },
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        PumpkinIcon,
                        { className: "h-full w-full" },
                      ),
                    },
                    `pumpkin-${index}`,
                  ),
                ),
                BATS.map((bat, index) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "span",
                    {
                      className: "pf-seasonal-bat",
                      style: {
                        ...bat.style,
                        animationDelay: animated ? bat.delay : void 0,
                      },
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        BatIcon,
                        { className: "h-full w-full" },
                      ),
                    },
                    `bat-${index}`,
                  ),
                ),
              ],
            },
          )
        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "pf-seasonal-snow",
            "data-testid": "seasonal-snow",
            children: SNOWFLAKES.map((flake, index) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "span",
                {
                  className: "pf-seasonal-snowflake",
                  style: {
                    left: flake.left,
                    top: animated ? "0%" : flake.top,
                    "--pf-snow-top": flake.top,
                    width: flake.size,
                    height: flake.size,
                    opacity: flake.opacity,
                    animationDelay: flake.delay,
                    animationDuration: flake.duration,
                  },
                },
                `snow-${index}`,
              ),
            ),
          }),
  });
}
