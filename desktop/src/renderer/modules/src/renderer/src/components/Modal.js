// src/renderer/src/components/Modal.tsx
var import_react_dom = require_react_dom();
var sizes$1 = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-4xl",
};
/**
 * Diálogo modal acessível e sem dependências extras. Portais mantêm o overlay
 * acima do shell, inclusive quando a página está com scroll.
 */
function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  testId,
  closeOnBackdrop = true,
}) {
  const titleId = (0, import_react.useId)();
  const descriptionId = (0, import_react.useId)();
  (0, import_react.useEffect)(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);
  if (!open) return null;
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className:
        "fixed inset-0 z-[90] flex items-center justify-center bg-background/75 px-4 py-8 backdrop-blur-md",
      role: "presentation",
      "data-testid": testId,
      onMouseDown: (event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": titleId,
        "aria-describedby": description ? descriptionId : void 0,
        className: cn(
          "pf-pop-in flex max-h-[min(86vh,860px)] w-full flex-col overflow-hidden rounded-token-lg border border-border/80 bg-surface/95 shadow-token backdrop-blur-2xl",
          sizes$1[size],
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
            className:
              "flex shrink-0 items-start gap-3 border-b border-border/70 px-5 py-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "min-w-0 flex-1",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                    id: titleId,
                    className: "font-display text-lg font-semibold text-text",
                    children: title,
                  }),
                  description
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        id: descriptionId,
                        className:
                          "mt-1 text-[11px] leading-relaxed text-muted",
                        children: description,
                      })
                    : null,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar",
                onClick: onClose,
                className:
                  "grid h-8 w-8 shrink-0 place-items-center rounded-token-sm text-muted transition-colors hover:bg-elevated hover:text-text",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-4 w-4",
                  "aria-hidden": "true",
                }),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "min-h-0 flex-1 overflow-y-auto px-5 py-4",
            children,
          }),
          footer
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
                className:
                  "flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border/70 bg-elevated/20 px-5 py-3",
                children: footer,
              })
            : null,
        ],
      }),
    }),
    document.body,
  );
}
