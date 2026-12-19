// src/renderer/src/components/mascot/MascotBubble.tsx
function MascotBubble({ name, text, side, actionLabel, onAction, onClose }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    role: "status",
    "aria-live": "polite",
    className: cn(
      "pf-pop-in relative w-[min(290px,calc(100vw-2rem))] rounded-token border border-primary/25 bg-surface/95 p-3 pl-3.5 shadow-token backdrop-blur-xl",
      side === "right" ? "origin-bottom-right" : "origin-bottom-left",
    ),
    "data-testid": "mascot-bubble",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: cn(
          "absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-primary/25 bg-surface/95",
          side === "right" ? "right-7" : "left-7",
        ),
        "aria-hidden": "true",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-start gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0 flex-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[8px] uppercase tracking-[0.16em] text-primary",
                children: name,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 text-[10px] leading-relaxed text-text",
                children: text,
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
            type: "button",
            "aria-label": "Fechar fala da Faísca",
            onClick: onClose,
            className:
              "grid h-5 w-5 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-text",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
              className: "h-3 w-3",
              "aria-hidden": "true",
            }),
          }),
        ],
      }),
      actionLabel && onAction
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
            size: "sm",
            variant: "ghost",
            className: "mt-2 h-7 w-full justify-between px-2 text-[9px]",
            onClick: onAction,
            children: [
              actionLabel,
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
                className: "h-3 w-3",
                "aria-hidden": "true",
              }),
            ],
          })
        : null,
    ],
  });
}
