// src/renderer/src/pages/PlaceholderPage.tsx
var readyFoundations = [
  "IPC validado e preload mínimo",
  "Snapshots, rollback e histórico",
  "Catálogo assinado com fallback",
  "Hardware, pontuação e latência reais",
];
function PlaceholderPage({ item, onNavigate }) {
  const Icon = item.icon;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-5 pb-8",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        className:
          "pf-dashboard-hero relative overflow-hidden rounded-token-lg border border-border/70 bg-surface/60 p-6 shadow-token backdrop-blur-2xl sm:p-8",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "pf-hero-glow",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "max-w-2xl",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "primary",
                    className: "normal-case tracking-normal",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, {
                        className: "h-3 w-3",
                      }),
                      " ",
                      item.phaseLabel ?? "Próxima fase",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                    className:
                      "mt-4 font-display text-4xl font-semibold tracking-tight text-text",
                    children: item.label,
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-2 text-sm leading-relaxed text-muted",
                    children: item.description,
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "mt-3 max-w-xl text-xs leading-relaxed text-muted",
                    children:
                      "O shell, os tokens e a navegação já estão prontos. Esta tela será conectada ao motor real sem atalhos inseguros.",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-5 flex flex-wrap gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "primary",
                        size: "md",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ArrowRight,
                          { className: "h-4 w-4" },
                        ),
                        onClick: () => onNavigate("home"),
                        children: "Voltar ao início",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "secondary",
                        size: "md",
                        onClick: () => onNavigate("news"),
                        children: "Ver catálogo",
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className:
                  "grid h-20 w-20 shrink-0 place-items-center rounded-token-lg border border-primary/30 bg-primary/10 text-primary shadow-token-glow",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
                  className: "h-9 w-9",
                  "aria-hidden": "true",
                }),
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-5 lg:col-span-7",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
                eyebrow: "Fundação",
                title: "O que já está funcionando por baixo",
                description:
                  "A próxima tela não começa do zero: ela usa os serviços já testados.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
                className: "mt-4 grid gap-2 sm:grid-cols-2",
                children: readyFoundations.map((foundation) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "li",
                    {
                      className:
                        "flex items-center gap-2 rounded-token-sm border border-border/60 bg-elevated/30 px-3 py-2.5 text-[11px] text-muted",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          CircleCheck,
                          {
                            className: "h-3.5 w-3.5 shrink-0 text-success",
                            "aria-hidden": "true",
                          },
                        ),
                        foundation,
                      ],
                    },
                    foundation,
                  ),
                ),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-5 lg:col-span-5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                    className: "h-4 w-4 text-success",
                  }),
                  "Sem atalhos perigosos",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-3 text-[11px] leading-relaxed text-muted",
                children:
                  "Nenhuma tela desta fase aplica tweaks, desativa proteções ou cria pontos de restauração silenciosamente. Quando a ferramenta chegar, a prévia, o snapshot e o revert continuam obrigatórios.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "mt-4 rounded-token-sm border border-border/60 bg-elevated/30 px-3 py-2.5 font-mono text-[10px] text-muted",
                children: [item.phaseLabel ?? "Próxima fase", " · planejado"],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
