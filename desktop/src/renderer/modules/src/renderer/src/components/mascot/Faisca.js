// src/renderer/src/components/mascot/Faisca.tsx
/**
 * Faísca — personagem vetorial original do PostFormat.
 * Feito de luz e circuitos; nenhum asset externo, nenhum código executável.
 */
function Faisca({
  state = "neutral",
  color = "#8B5CF6",
  accessories = [],
  size = 120,
  animated = true,
  className,
  label,
}) {
  const rawId = (0, import_react.useId)().replace(/[:]/g, "");
  const bodyGradient = `faisca-body-${rawId}`;
  const glowGradient = `faisca-glow-${rawId}`;
  const has = (accessory) => accessories.includes(accessory);
  const style = {
    "--pf-faisca-color": color,
    width: size,
    height: size,
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: cn(
      "relative shrink-0",
      animated && "pf-faisca-float",
      className,
    ),
    style,
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
      viewBox: "0 0 140 140",
      width: size,
      height: size,
      role: "img",
      "aria-label": label ?? "Faísca, mascote do PostFormat",
      className: "overflow-visible",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", {
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
              id: glowGradient,
              cx: "50%",
              cy: "50%",
              r: "50%",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                  offset: "0%",
                  stopColor: "var(--pf-faisca-color)",
                  stopOpacity: "0.32",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                  offset: "70%",
                  stopColor: "var(--pf-faisca-color)",
                  stopOpacity: "0.08",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                  offset: "100%",
                  stopColor: "var(--pf-faisca-color)",
                  stopOpacity: "0",
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
              id: bodyGradient,
              x1: "30",
              y1: "20",
              x2: "110",
              y2: "120",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                  offset: "0%",
                  stopColor: "var(--pf-faisca-color)",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                  offset: "58%",
                  stopColor: "var(--pf-faisca-color)",
                  stopOpacity: "0.88",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
                  offset: "100%",
                  stopColor: "var(--pf-faisca-color)",
                  stopOpacity: "0.52",
                }),
              ],
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "70",
          cy: "68",
          r: "64",
          fill: `url(#${glowGradient})`,
        }),
        has("cape")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M52 76C30 84 23 111 33 128L70 111L107 128C117 111 110 84 88 76Z",
              fill: "var(--pf-faisca-color)",
              opacity: "0.52",
              stroke: "var(--pf-faisca-color)",
              strokeOpacity: "0.5",
              strokeWidth: "1.5",
            })
          : null,
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
          className: animated ? "pf-faisca-sparks" : void 0,
          opacity: "0.9",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M25 101C17 95 14 87 17 80C23 87 28 92 34 94Z",
              fill: "var(--pf-faisca-color)",
              opacity: "0.55",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M115 101C123 95 126 87 123 80C117 87 112 92 106 94Z",
              fill: "var(--pf-faisca-color)",
              opacity: "0.55",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
              cx: "20",
              cy: "73",
              r: "2.4",
              fill: "var(--pf-faisca-color)",
              opacity: "0.6",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
              cx: "121",
              cy: "71",
              r: "2",
              fill: "var(--pf-faisca-color)",
              opacity: "0.6",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
              cx: "31",
              cy: "58",
              r: "1.5",
              fill: "var(--pf-faisca-color)",
              opacity: "0.5",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
              cx: "110",
              cy: "57",
              r: "1.5",
              fill: "var(--pf-faisca-color)",
              opacity: "0.5",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
          cx: "70",
          cy: "123",
          rx: "27",
          ry: "4.5",
          fill: "var(--pf-faisca-color)",
          opacity: "0.14",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M51 31C42 17 51 9 58 23C62 16 66 14 70 22C74 14 78 16 82 23C89 9 98 17 89 31Z",
          fill: "var(--pf-faisca-color)",
          opacity: "0.82",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M70 23C93 23 111 41 111 65C111 90 95 108 70 119C45 108 29 90 29 65C29 41 47 23 70 23Z",
          fill: `url(#${bodyGradient})`,
          stroke: "var(--pf-faisca-color)",
          strokeWidth: "1.4",
          strokeOpacity: "0.8",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
          cx: "57",
          cy: "43",
          rx: "17",
          ry: "11",
          fill: "#FFFFFF",
          opacity: "0.17",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M38 76C46 92 57 102 70 107C83 102 94 92 102 76",
          fill: "none",
          stroke: "#FFFFFF",
          strokeWidth: "1.4",
          strokeOpacity: "0.22",
          strokeLinecap: "round",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
          fill: "none",
          stroke: "#FFFFFF",
          strokeOpacity: "0.3",
          strokeWidth: "1.2",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M35 57H43L46 63H55",
              strokeLinecap: "round",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M105 57H97L94 63H85",
              strokeLinecap: "round",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
              cx: "58",
              cy: "90",
              r: "2.2",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
              cx: "82",
              cy: "90",
              r: "2.2",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M60 91H80",
              strokeLinecap: "round",
            }),
          ],
        }),
        has("halo")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
              cx: "70",
              cy: "12",
              rx: "22",
              ry: "5.5",
              fill: "none",
              stroke: "#F6D365",
              strokeWidth: "3.2",
              opacity: "0.95",
            })
          : null,
        has("headphones")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M38 47C38 20 102 20 102 47",
                  fill: "none",
                  stroke: "#1C2440",
                  strokeWidth: "4.5",
                  strokeLinecap: "round",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
                  x: "29",
                  y: "48",
                  width: "14",
                  height: "24",
                  rx: "7",
                  fill: "#1C2440",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
                  x: "97",
                  y: "48",
                  width: "14",
                  height: "24",
                  rx: "7",
                  fill: "#1C2440",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
                  x: "32",
                  y: "53",
                  width: "5",
                  height: "14",
                  rx: "2.5",
                  fill: "var(--pf-faisca-color)",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
                  x: "103",
                  y: "53",
                  width: "5",
                  height: "14",
                  rx: "2.5",
                  fill: "var(--pf-faisca-color)",
                }),
              ],
            })
          : null,
        has("hat")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M46 29L52 10H88L94 29Z",
                  fill: "#232947",
                  stroke: "#3C456B",
                  strokeWidth: "1.2",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
                  x: "39",
                  y: "26",
                  width: "62",
                  height: "7",
                  rx: "3.5",
                  fill: "#232947",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
                  x: "51",
                  y: "20",
                  width: "38",
                  height: "4",
                  rx: "2",
                  fill: "var(--pf-faisca-color)",
                }),
              ],
            })
          : null,
        has("crown")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M42 25L45 7L56 16L70 4L84 16L95 7L98 25Z",
              fill: "#F6D365",
              stroke: "#D9A928",
              strokeWidth: "1.3",
            })
          : null,
        has("glasses")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
              fill: "none",
              stroke: "#17203B",
              strokeWidth: "2.6",
              strokeLinecap: "round",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
                  cx: "55",
                  cy: "69",
                  r: "11",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
                  cx: "85",
                  cy: "69",
                  r: "11",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M66 69H74",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M44 65L36 61",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M96 65L104 61",
                }),
              ],
            })
          : null,
        has("visor")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
                  x: "39",
                  y: "59",
                  width: "62",
                  height: "20",
                  rx: "9",
                  fill: "#0F172A",
                  fillOpacity: "0.45",
                  stroke: "#C4B5FD",
                  strokeWidth: "1.4",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M46 68H64",
                  stroke: "#DDD6FE",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M77 68H94",
                  stroke: "#DDD6FE",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                }),
              ],
            })
          : null,
        has("scarf")
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M44 87C51 96 89 96 96 87L99 96C88 105 52 105 41 96Z",
                  fill: "#F97316",
                  stroke: "#C2410C",
                  strokeWidth: "1.2",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M88 98L94 119L84 116L80 99Z",
                  fill: "#F97316",
                  stroke: "#C2410C",
                  strokeWidth: "1.2",
                }),
              ],
            })
          : null,
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, { state }),
        state === "celebrating"
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
              fill: "#FDE68A",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M25 34L28 27L31 34L38 37L31 40L28 47L25 40L18 37Z",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M111 40L113 35L115 40L120 42L115 44L113 49L111 44L106 42Z",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
                  cx: "19",
                  cy: "51",
                  r: "1.8",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
                  cx: "121",
                  cy: "53",
                  r: "1.5",
                }),
              ],
            })
          : null,
        state === "sleeping"
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
              fill: "none",
              stroke: "#EDE9FE",
              strokeWidth: "2.2",
              strokeLinecap: "round",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M106 30L115 30L106 39L115 39",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
                  d: "M117 20L123 20L117 27L123 27",
                  opacity: "0.7",
                }),
              ],
            })
          : null,
      ],
    }),
  });
}
function Face({ state }) {
  const dark = "#1F1B3A";
  if (state === "sleeping")
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
      fill: "none",
      stroke: dark,
      strokeWidth: "2.4",
      strokeLinecap: "round",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M50 69C53 73 58 73 61 69",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M79 69C82 73 87 73 90 69",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M66 84C69 86 72 86 75 84",
        }),
      ],
    });
  if (state === "happy" || state === "celebrating")
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
          fill: "none",
          stroke: dark,
          strokeWidth: "2.7",
          strokeLinecap: "round",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M49 71C52 65 58 65 61 71",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M79 71C82 65 88 65 91 71",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M60 80C64 88 76 88 80 80C74 83 66 83 60 80Z",
          fill: dark,
          opacity: "0.9",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "45",
          cy: "80",
          r: "4",
          fill: "#FB7185",
          opacity: "0.35",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "95",
          cy: "80",
          r: "4",
          fill: "#FB7185",
          opacity: "0.35",
        }),
      ],
    });
  if (state === "worried")
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
          fill: "none",
          stroke: dark,
          strokeWidth: "2.2",
          strokeLinecap: "round",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M48 60L60 63",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M92 60L80 63",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "55",
          cy: "72",
          r: "3.5",
          fill: dark,
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "85",
          cy: "72",
          r: "3.5",
          fill: dark,
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M62 86C66 83 74 83 78 86",
          fill: "none",
          stroke: dark,
          strokeWidth: "2.2",
          strokeLinecap: "round",
        }),
      ],
    });
  if (state === "thinking")
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "56",
          cy: "70",
          r: "5",
          fill: dark,
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "84",
          cy: "70",
          r: "5",
          fill: dark,
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "58",
          cy: "68",
          r: "1.7",
          fill: "#FFFFFF",
          opacity: "0.8",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "86",
          cy: "68",
          r: "1.7",
          fill: "#FFFFFF",
          opacity: "0.8",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
          cx: "73",
          cy: "85",
          r: "4.5",
          fill: "none",
          stroke: dark,
          strokeWidth: "2.2",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
          fill: "none",
          stroke: dark,
          strokeWidth: "2",
          strokeLinecap: "round",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M45 60C49 57 54 57 58 59",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M95 60C91 57 86 57 82 59",
            }),
          ],
        }),
      ],
    });
  if (state === "working")
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
          fill: "none",
          stroke: dark,
          strokeWidth: "2.6",
          strokeLinecap: "round",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M49 68H61",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M79 68H91",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M48 61L60 63",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
              d: "M92 61L80 63",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
          d: "M63 84H77",
          stroke: dark,
          strokeWidth: "2.4",
          strokeLinecap: "round",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
          fill: "none",
          stroke: "#FDE68A",
          strokeWidth: "2",
          strokeLinecap: "round",
          className: "pf-faisca-working",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
            d: "M105 81L108 88L115 91L108 94L105 101L102 94L95 91L102 88Z",
          }),
        }),
      ],
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
        cx: "55",
        cy: "70",
        r: "4.3",
        fill: dark,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
        cx: "85",
        cy: "70",
        r: "4.3",
        fill: dark,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
        cx: "56.5",
        cy: "68.5",
        r: "1.4",
        fill: "#FFFFFF",
        opacity: "0.75",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
        cx: "86.5",
        cy: "68.5",
        r: "1.4",
        fill: "#FFFFFF",
        opacity: "0.75",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
        d: "M64 82C67 85 73 85 76 82",
        fill: "none",
        stroke: dark,
        strokeWidth: "2.2",
        strokeLinecap: "round",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
        cx: "45",
        cy: "80",
        r: "3.5",
        fill: "#FB7185",
        opacity: "0.25",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
        cx: "95",
        cy: "80",
        r: "3.5",
        fill: "#FB7185",
        opacity: "0.25",
      }),
    ],
  });
}
