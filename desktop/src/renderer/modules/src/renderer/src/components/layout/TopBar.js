// src/renderer/src/components/layout/TopBar.tsx
function TopBar({ activeNav, info, helper, onOpenPalette }) {
  const active = NAVIGATION_BY_ID[activeNav];
  const toggleMode = useUiStore((state) => state.toggleMode);
  const { mode } = useTheme();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
    className:
      "flex flex-col gap-4 px-6 pb-2 pt-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "min-w-0",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted/70",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                children: "PostFormat",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "text-border",
                children: "/",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "text-secondary",
                children: active.label,
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-1.5 truncate text-xs text-muted",
            children: active.description,
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
            type: "button",
            onClick: onOpenPalette,
            className:
              "group flex h-10 min-w-[220px] items-center gap-2 rounded-full border border-border/70 bg-surface/65 px-4 text-left text-xs text-muted shadow-token backdrop-blur-xl transition-colors hover:border-primary/35 hover:text-text sm:min-w-[280px]",
            "aria-label": "Abrir paleta de comandos (Ctrl+K)",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
                className: "h-3.5 w-3.5 text-muted group-hover:text-primary",
                "aria-hidden": "true",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "flex-1 truncate",
                children: "Buscar ou executar…",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
                className:
                  "inline-flex items-center gap-1 rounded-md border border-border/70 bg-elevated/70 px-1.5 py-0.5 font-mono text-[9px] text-muted",
                children: "Ctrl K",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "sm",
            onClick: toggleMode,
            className:
              "h-10 w-10 rounded-full border border-border/70 bg-surface/65 px-0",
            "aria-label":
              mode === "dark"
                ? "Mudar para tema claro"
                : "Mudar para tema escuro",
            title:
              mode === "dark"
                ? "Mudar para tema claro"
                : "Mudar para tema escuro",
            children:
              mode === "dark"
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
                    className: "h-4 w-4",
                    "aria-hidden": "true",
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {
                    className: "h-4 w-4",
                    "aria-hidden": "true",
                  }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "neutral",
            className:
              "hidden h-10 px-3 normal-case tracking-normal md:inline-flex",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, {
                className: "h-3 w-3 text-success",
                "aria-hidden": "true",
              }),
              "Uso offline",
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone:
              helper?.state === "error"
                ? "danger"
                : helper?.state === "ready"
                  ? "success"
                  : "neutral",
            className: cn(
              "hidden h-10 px-3 normal-case tracking-normal xl:inline-flex",
            ),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusDot, {
                tone:
                  helper?.state === "error"
                    ? "danger"
                    : helper?.state === "ready"
                      ? "success"
                      : "neutral",
                pulse: helper?.state === "ready",
              }),
              helper ? helperStateLabel(helper.state) : "Verificando…",
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60 sm:inline",
            children: info ? `v${info.version}` : "—",
          }),
        ],
      }),
    ],
  });
}
