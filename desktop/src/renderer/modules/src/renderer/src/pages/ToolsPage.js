// src/renderer/src/pages/ToolsPage.tsx
var TABS$1 = [
  {
    id: "cleanup",
    label: "Limpeza",
    icon: Trash2,
  },
  {
    id: "processes",
    label: "Processos",
    icon: ListTree,
  },
  {
    id: "uninstaller",
    label: "Desinstalador",
    icon: PackageMinus,
  },
  {
    id: "duplicates",
    label: "Duplicados",
    icon: Copy,
  },
  {
    id: "storage",
    label: "Armazenamento",
    icon: ChartPie,
  },
];
function ToolsPage() {
  const [tab, setTab] = (0, import_react.useState)("cleanup");
  const tools = useToolsData();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-8",
    "data-testid": "tools-page",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
        className:
          "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[10px] uppercase tracking-[0.24em] text-secondary",
                children: "Ferramentas do sistema",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Ferramentas e limpeza",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Processos, limpeza com prévia, desinstalação pelo winget, duplicados e mapa de disco. Ações destrutivas exigem confirmação e os restos vão para a Lixeira quando possível.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "success",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                    className: "h-3 w-3",
                  }),
                  " confirmação obrigatória",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "info",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, {
                    className: "h-3 w-3",
                  }),
                  " local e offline",
                ],
              }),
            ],
          }),
        ],
      }),
      tools.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-start justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-2.5 text-[11px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-start gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "mt-0.5 h-4 w-4 shrink-0",
                  }),
                  " ",
                  tools.error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar erro",
                onClick: tools.clearError,
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className:
          "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/55 p-1",
        "data-testid": "tools-tabs",
        children: TABS$1.map((entry) => {
          const Icon = entry.icon;
          const selected = tab === entry.id;
          return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            Button,
            {
              size: "sm",
              variant: selected ? "primary" : "ghost",
              className: cn(
                "h-8 rounded-token-sm px-3 text-[10px]",
                !selected && "text-muted",
              ),
              icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
                className: "h-3.5 w-3.5",
              }),
              onClick: () => setTab(entry.id),
              "data-testid": `tools-tab-${entry.id}`,
              children: entry.label,
            },
            entry.id,
          );
        }),
      }),
      tab === "cleanup"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CleanupPanel, { tools })
        : null,
      tab === "processes"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProcessPanel, { tools })
        : null,
      tab === "uninstaller"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UninstallerPanel, {
            tools,
          })
        : null,
      tab === "duplicates"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuplicatesPanel, {
            tools,
          })
        : null,
      tab === "storage"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoragePanel, { tools })
        : null,
    ],
  });
}
