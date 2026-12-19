// src/renderer/src/components/tools/StoragePanel.tsx
function TreeNode({ node, maxBytes, depth }) {
  const width =
    maxBytes > 0 ? Math.max(1, (node.sizeBytes / maxBytes) * 100) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-center gap-2 py-1",
        style: { paddingLeft: `${Math.min(depth, 4) * 12}px` },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
            className: "h-3 w-3 shrink-0 text-primary/80",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "min-w-0 flex-1 truncate text-[10px] text-text",
            title: node.displayName,
            children: node.displayName,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "font-mono text-[8px] text-muted",
            children: formatBytes(node.sizeBytes),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "ml-4 h-1 overflow-hidden rounded-full bg-elevated/70",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: cn(
            "h-full rounded-full",
            depth === 0 ? "bg-primary" : "bg-primary/50",
          ),
          style: { width: `${width}%` },
        }),
      }),
      node.children?.map((child) =>
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          TreeNode,
          {
            node: child,
            maxBytes,
            depth: depth + 1,
          },
          child.id,
        ),
      ),
    ],
  });
}
function StoragePanel({ tools }) {
  const analysis = tools.storageAnalysis;
  const maxChildBytes =
    analysis?.tree.children?.reduce(
      (max, child) => Math.max(max, child.sizeBytes),
      0,
    ) ?? 0;
  const usedBytes = analysis
    ? Math.max(0, analysis.totalBytes - analysis.freeBytes)
    : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "grid gap-4 lg:grid-cols-12",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "lg:col-span-8",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPie, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Mapa de armazenamento",
              }),
              analysis
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: "info",
                    className: "ml-auto normal-case tracking-normal",
                    children: analysis.rootLabel,
                  })
                : null,
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "secondary",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                loading: tools.loadingAnalysis,
                onClick: () => void tools.analyzeStorage(),
                "data-testid": "storage-analyze",
                children: "Analisar disco do sistema",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "p-4",
            children:
              tools.loadingAnalysis && !analysis
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-20",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-40",
                      }),
                    ],
                  })
                : !analysis
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        HardDrive,
                        { className: "h-5 w-5" },
                      ),
                      title: "Nenhuma análise nesta sessão",
                      description:
                        "A varredura é local e limitada por tempo para não travar o app. Ela não abre arquivos nem envia nomes de pastas para a internet.",
                      action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        Button,
                        {
                          size: "sm",
                          variant: "secondary",
                          onClick: () => void tools.analyzeStorage(),
                          children: "Analisar agora",
                        },
                      ),
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "space-y-4",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "grid gap-2 sm:grid-cols-3",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className:
                                  "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "text-[8px] uppercase tracking-[0.12em] text-muted",
                                      children: "Capacidade",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "mt-1 font-display text-xl font-semibold text-text",
                                      children: formatBytes(
                                        analysis.totalBytes,
                                      ),
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className:
                                  "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "text-[8px] uppercase tracking-[0.12em] text-muted",
                                      children: "Em uso",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "mt-1 font-display text-xl font-semibold text-text",
                                      children: formatBytes(usedBytes),
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className:
                                  "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "text-[8px] uppercase tracking-[0.12em] text-muted",
                                      children: "Livre",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "mt-1 font-display text-xl font-semibold text-success",
                                      children: formatBytes(analysis.freeBytes),
                                    },
                                  ),
                                ],
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "flex flex-wrap items-center gap-2",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "text-[10px] font-semibold text-text",
                                      children: "Maiores pastas e arquivos",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      className:
                                        "ml-auto font-mono text-[8px] text-muted",
                                      children: [
                                        "gerado ",
                                        formatDateTime(analysis.generatedAt),
                                      ],
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                              className: "mt-2 space-y-1",
                              children: analysis.tree.children?.length
                                ? analysis.tree.children.map((child) =>
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      TreeNode,
                                      {
                                        node: child,
                                        maxBytes: maxChildBytes,
                                        depth: 0,
                                      },
                                      child.id,
                                    ),
                                  )
                                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className: "text-[10px] text-muted",
                                      children:
                                        "A varredura não conseguiu listar pastas dentro do prazo. Rode novamente ou verifique permissões.",
                                    },
                                  ),
                            }),
                          ],
                        }),
                      ],
                    }),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "lg:col-span-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center gap-2 border-b border-border/60 px-4 py-3",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
                className: "h-4 w-4 text-info",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Limites desta leitura",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-3 p-4 text-[10px] leading-relaxed text-muted",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                children:
                  "A análise percorre o disco do sistema com limite de tempo e de entradas. Em discos muito cheios, os tamanhos podem ficar parciais; a UI mostra quando não há pastas listadas.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                children: analysis
                  ? `${formatNumber(analysis.inaccessibleCount, 0)} item(ns) sem permissão de leitura.`
                  : "Itens sem permissão são contados e ignorados, nunca forçados.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                children:
                  "Esta tela é somente leitura. Para liberar espaço, use a aba Limpeza, que mostra uma prévia e exige confirmação.",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
