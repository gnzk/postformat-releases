// src/renderer/src/components/network/LatencyChart.tsx
var WIDTH = 640;
var HEIGHT = 210;
var PADDING = 28;
function pathFor(points) {
  let path = "";
  let drawing = false;
  for (const point of points) {
    if (!point) {
      drawing = false;
      continue;
    }
    path += `${drawing ? "L" : "M"}${point[0].toFixed(1)},${point[1].toFixed(1)} `;
    drawing = true;
  }
  return path.trim();
}
function LatencyChart({ result, reducedMotion }) {
  if (!result)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
        className: "h-5 w-5",
      }),
      title: "Sem amostras para desenhar",
      description:
        "Rode um teste de latência. Perdas aparecem como lacunas; nenhum valor é interpolado.",
    });
  const targets = LATENCY_TARGET_ORDER.map((targetId) =>
    result.targets.find((target) => target.targetId === targetId),
  ).filter((target) => Boolean(target));
  const rawMax = Math.max(
    ...targets.map((target) => maxSample(target.samplesMs)),
    0,
  );
  const maxValue = Math.max(10, Math.ceil(rawMax / 10) * 10);
  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(maxValue * ratio),
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-2",
    "data-testid": "network-chart",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
        viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
        role: "img",
        "aria-label": "Gráfico de amostras de ping por destino",
        className: "h-auto w-full",
        children: [
          gridValues.map((value) => {
            const y = 182 - (value / maxValue) * 154;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "g",
              {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
                    x1: PADDING,
                    x2: 612,
                    y1: y,
                    y2: y,
                    stroke: "rgb(var(--pf-border-rgb) / 0.45)",
                    strokeDasharray: "3 5",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
                    x: 22,
                    y: y + 3,
                    textAnchor: "end",
                    className: "font-mono text-[8px]",
                    fill: "rgb(var(--pf-muted-rgb))",
                    children: value,
                  }),
                ],
              },
              value,
            );
          }),
          targets.map((target) => {
            const meta = LATENCY_TARGET_META[target.targetId];
            const points = samplePoints(
              target.samplesMs,
              WIDTH,
              HEIGHT,
              PADDING,
              maxValue,
            );
            const path = pathFor(points);
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "g",
              {
                children: [
                  path
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.path, {
                        d: path,
                        fill: "none",
                        stroke: meta.color,
                        strokeWidth: 2,
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        initial: reducedMotion
                          ? false
                          : {
                              pathLength: 0,
                              opacity: 0.4,
                            },
                        animate: {
                          pathLength: 1,
                          opacity: 1,
                        },
                        transition: reducedMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.7,
                              ease: "easeOut",
                            },
                      })
                    : null,
                  points.map((point, index) =>
                    point
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          "circle",
                          {
                            cx: point[0],
                            cy: point[1],
                            r: 2.2,
                            fill: meta.color,
                          },
                          `${target.targetId}-${index}`,
                        )
                      : null,
                  ),
                ],
              },
              target.targetId,
            );
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
            x: PADDING,
            y: 204,
            className: "font-mono text-[8px]",
            fill: "rgb(var(--pf-muted-rgb))",
            children: "amostras em ordem · ms",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "flex flex-wrap gap-3",
        children: targets.map((target) => {
          const meta = LATENCY_TARGET_META[target.targetId];
          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "span",
            {
              className: "flex items-center gap-1.5 text-[10px] text-muted",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "h-2 w-2 rounded-full",
                  style: { backgroundColor: meta.color },
                  "aria-hidden": "true",
                }),
                meta.label,
              ],
            },
            target.targetId,
          );
        }),
      }),
    ],
  });
}
