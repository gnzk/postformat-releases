// src/renderer/src/components/optimize/ConfirmDialog.tsx
function ConfirmDialog({
  open,
  title,
  description,
  children,
  confirmLabel,
  loading = false,
  danger = false,
  dangerNote,
  acknowledgement,
  onConfirm,
  onCancel,
}) {
  const [acknowledged, setAcknowledged] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    if (open) setAcknowledged(false);
  }, [open, title]);
  const blocked = Boolean(acknowledgement) && !acknowledged;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
    open,
    onClose: onCancel,
    title,
    ...(description ? { description } : {}),
    size: "sm",
    testId: "confirm-dialog",
    closeOnBackdrop: !loading,
    footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      import_jsx_runtime.Fragment,
      {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "sm",
            onClick: onCancel,
            disabled: loading,
            children: "Cancelar",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: danger ? "danger" : "primary",
            size: "sm",
            loading,
            disabled: blocked,
            "data-testid": "confirm-dialog-confirm",
            onClick: onConfirm,
            children: confirmLabel,
          }),
        ],
      },
    ),
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-3",
      children: [
        danger && dangerNote !== null
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className:
                "flex items-start gap-2 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] leading-relaxed text-danger",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
                  className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                  "aria-hidden": "true",
                }),
                dangerNote ??
                  "Esta ação altera o Windows e usa os snapshots do PostFormat. Revise antes de continuar.",
              ],
            })
          : null,
        children,
        acknowledgement
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
              className:
                "flex items-start gap-2 text-[10px] leading-relaxed text-text",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                  type: "checkbox",
                  checked: acknowledged,
                  onChange: (event) => setAcknowledged(event.target.checked),
                  "data-testid": "confirm-dialog-ack",
                  className: "mt-0.5 accent-[rgb(var(--pf-danger-rgb))]",
                }),
                acknowledgement,
              ],
            })
          : null,
      ],
    }),
  });
}
