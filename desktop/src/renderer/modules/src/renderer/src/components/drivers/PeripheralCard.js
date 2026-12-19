// src/renderer/src/components/drivers/PeripheralCard.tsx
function PeripheralCard({
  entry,
  suggested,
  isCustom,
  busy,
  onInstall,
  onOpen,
  onRemove,
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex flex-col rounded-token border border-border/70 bg-surface/55 p-4 shadow-token backdrop-blur-xl",
    "data-testid": `peripheral-card-${entry.id}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-start gap-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "grid h-9 w-9 shrink-0 place-items-center rounded-token-sm border border-border/60 bg-elevated/50 text-primary",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
              className: "h-4 w-4",
              "aria-hidden": "true",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0 flex-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex flex-wrap items-center gap-1.5",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[12px] font-semibold text-text",
                    children: entry.name,
                  }),
                  suggested
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                        tone: "success",
                        className: "normal-case tracking-normal",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            ShieldCheck,
                            { className: "h-3 w-3" },
                          ),
                          " combina com o PC",
                        ],
                      })
                    : null,
                  isCustom
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                        tone: "neutral",
                        className: "normal-case tracking-normal",
                        children: "personalizado",
                      })
                    : null,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-0.5 text-[10px] text-muted",
                children: [
                  entry.vendor,
                  " · ",
                  PERIPHERAL_CATEGORY_LABELS[entry.category],
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 text-[10px] leading-relaxed text-muted",
                children: localizedText(entry.description),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "mt-1.5 flex items-center gap-1 truncate font-mono text-[8px] text-muted",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, {
                    className: "h-3 w-3 shrink-0",
                  }),
                  entry.officialUrl,
                ],
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-auto flex flex-wrap items-center justify-end gap-2 pt-3",
        children: [
          onRemove
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
                  className: "h-3.5 w-3.5",
                }),
                onClick: onRemove,
                title: "Remover link personalizado",
                children: "Remover",
              })
            : null,
          entry.wingetId
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "secondary",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
                  className: "h-3.5 w-3.5",
                }),
                loading: busy,
                onClick: onInstall,
                children: "Instalar winget",
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "secondary",
            size: "sm",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
              className: "h-3.5 w-3.5",
            }),
            onClick: onOpen,
            children: "Página oficial",
          }),
        ],
      }),
    ],
  });
}
