// src/renderer/src/components/network/TargetResultCard.tsx
function TargetResultCard({ target }) {
  const meta = LATENCY_TARGET_META[target.targetId];
  const quality = latencyQuality(target.avgMs);
  const hostLabel =
    target.targetId === "gateway"
      ? "gateway local · IP nunca exibido nem salvo"
      : target.host;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "rounded-token border border-border/70 bg-surface/55 p-4 shadow-token backdrop-blur-xl",
    "data-testid": `latency-target-${target.targetId}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-start justify-between gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex items-center gap-1.5",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "h-2 w-2 rounded-full",
                    style: { backgroundColor: meta.color },
                    "aria-hidden": "true",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[11px] font-semibold text-text",
                    children: meta.label,
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-0.5 truncate font-mono text-[9px] text-muted",
                title: hostLabel,
                children: hostLabel,
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
            tone: quality.tone,
            className: "normal-case tracking-normal",
            children: quality.label,
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-2 flex items-end justify-between gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "font-display text-2xl font-semibold text-text",
            children: formatMs(target.avgMs),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "font-mono text-[9px] text-muted",
            children: [target.received, "/", target.sent, " respostas"],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "rounded-token-sm bg-elevated/40 px-2 py-1.5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[8px] uppercase text-muted",
                children: "mín",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[10px] text-text",
                children: formatMs(target.minMs),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "rounded-token-sm bg-elevated/40 px-2 py-1.5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[8px] uppercase text-muted",
                children: "máx",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[10px] text-text",
                children: formatMs(target.maxMs),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "rounded-token-sm bg-elevated/40 px-2 py-1.5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[8px] uppercase text-muted",
                children: "jitter",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[10px] text-text",
                children: formatMs(target.jitterMs),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "rounded-token-sm bg-elevated/40 px-2 py-1.5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[8px] uppercase text-muted",
                children: "perda",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "font-mono text-[10px] text-text",
                children: formatPercent(target.lossPercent),
              }),
            ],
          }),
        ],
      }),
      target.received === 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className:
              "mt-2 rounded-token-sm border border-warning/30 bg-warning/10 px-2 py-1.5 text-[9px] leading-relaxed text-warning",
            children: [
              "Nenhuma resposta. O resultado é mostrado como perda real, sem inventar latência.",
              target.errorKey ? ` (${target.errorKey})` : "",
            ],
          })
        : null,
    ],
  });
}
