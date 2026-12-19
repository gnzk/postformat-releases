// src/renderer/src/components/tools/CleanupPanel.tsx
function CleanupPanel({ tools }) {
  const [selected, setSelected] = (0, import_react.useState)([]);
  const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const { recordAchievement } = useMascot();
  const { loadCleanup } = tools;
  (0, import_react.useEffect)(() => {
    loadCleanup();
  }, [loadCleanup]);
  (0, import_react.useEffect)(() => {
    if (!tools.cleanupPreview) return;
    setSelected(
      tools.cleanupPreview.categories
        .filter((category) => category.selectable && category.recommended)
        .map((category) => category.id),
    );
  }, [tools.cleanupPreview]);
  const selectedSet = (0, import_react.useMemo)(
    () => new Set(selected),
    [selected],
  );
  const selectedCategories =
    tools.cleanupPreview?.categories.filter((category) =>
      selectedSet.has(category.id),
    ) ?? [];
  const selectedBytes = selectedCategories.reduce(
    (sum, category) => sum + category.estimatedBytes,
    0,
  );
  const toggle = (id) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id],
    );
  };
  const run = async () => {
    if (!tools.cleanupPreview || selected.length === 0) return;
    const success = await tools.runCleanup(tools.cleanupPreview.previewId, [
      ...selected,
    ]);
    setConfirmOpen(false);
    if (success) {
      recordAchievement("cleanup-completed");
      setNotice(
        "Limpeza concluída. Uma nova prévia foi calculada com o espaço restante.",
      );
    }
  };
  if (tools.loadingCleanup && !tools.cleanupPreview)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-2",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "text-[10px] text-muted",
          children:
            "Medindo caches locais. Isso pode levar alguns segundos na primeira abertura e não apaga nada.",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-14",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-14",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-14",
        }),
      ],
    });
  if (!tools.cleanupPreview)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
        className: "h-5 w-5",
      }),
      title: "Prévia de limpeza indisponível",
      description: "Não foi possível medir os caches agora. Nada foi apagado.",
      action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        variant: "secondary",
        onClick: () => void tools.loadCleanup(),
        children: "Tentar novamente",
      }),
    });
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Limpeza de arquivos",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "info",
                className: "ml-auto normal-case tracking-normal",
                children: [
                  "prévia ",
                  formatBytes(tools.cleanupPreview.totalBytes),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "divide-y divide-border/50",
            children: tools.cleanupPreview.categories.map((category) => {
              const checked = selectedSet.has(category.id);
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "label",
                {
                  className:
                    "flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-elevated/20",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "checkbox",
                      checked,
                      disabled: !category.selectable,
                      onChange: () => toggle(category.id),
                      className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                      "data-testid": `cleanup-category-${category.id}`,
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                      className: "min-w-0 flex-1",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                          className: "flex flex-wrap items-center gap-1.5",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "text-[11px] font-medium text-text",
                                children: CLEANUP_LABELS[category.id],
                              },
                            ),
                            category.recommended
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  Badge,
                                  {
                                    tone: "success",
                                    className: "normal-case tracking-normal",
                                    children: "recomendado",
                                  },
                                )
                              : null,
                            !category.selectable
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  Badge,
                                  {
                                    tone: "warning",
                                    className: "normal-case tracking-normal",
                                    children: "indisponível nesta versão",
                                  },
                                )
                              : null,
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                          className: "mt-0.5 block text-[9px] text-muted",
                          children:
                            category.fileCount === 0
                              ? "Nenhum arquivo encontrado"
                              : `${formatNumber(category.fileCount, 0)} arquivo(s) · ${formatBytes(category.estimatedBytes)}`,
                        }),
                        category.id === "windows-update-cache" ||
                        category.id === "delivery-optimization" ||
                        category.id === "windows-old"
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "mt-1 block text-[9px] text-warning",
                                children:
                                  "Exige elevação; o helper não executa limpeza nesta versão. Use Configurações do Windows.",
                              },
                            )
                          : null,
                        category.id === "recycle-bin"
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "mt-1 block text-[9px] text-warning",
                                children:
                                  "A Lixeira não é esvaziada pelo PostFormat. Use a Lixeira do Windows para revisar antes.",
                              },
                            )
                          : null,
                      ],
                    }),
                  ],
                },
                category.id,
              );
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-wrap items-center gap-2 border-t border-border/60 px-4 py-3",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "text-[10px] text-muted",
                children: [
                  "Selecionado: ",
                  formatBytes(selectedBytes),
                  " em ",
                  selected.length,
                  " categoria(s).",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "danger",
                className: "ml-auto",
                disabled: selected.length === 0,
                loading: tools.cleaning,
                onClick: () => setConfirmOpen(true),
                "data-testid": "cleanup-run",
                children: "Limpar selecionados",
              }),
            ],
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
                className: "h-4 w-4 text-warning",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Antes de limpar",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-3 p-4 text-[10px] leading-relaxed text-muted",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                children:
                  "A limpeza apaga apenas o conteúdo das pastas conhecidas. Pastas de sistema amplas, raízes de disco e a Lixeira ficam intocadas.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                children:
                  "Feche navegadores antes de limpar caches. Arquivos em uso podem permanecer, e o PostFormat informará se nada pôde ser removido.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "flex items-start gap-2 rounded-token-sm border border-info/30 bg-info/10 px-3 py-2 text-info",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
                    className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                  }),
                  "Previews expiram em 15 minutos. Se expirar, gere outra; nunca removemos uma seleção antiga.",
                ],
              }),
              tools.cleanupPreview.warnings.length > 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-1 text-[9px] text-warning",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        children:
                          "· Navegadores abertos podem bloquear parte da limpeza.",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        children:
                          "· Categorias com elevação continuam desabilitadas.",
                      }),
                    ],
                  })
                : null,
              notice
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "rounded-token-sm border border-success/30 bg-success/10 px-3 py-2 text-success",
                    children: notice,
                  })
                : null,
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: confirmOpen,
        title: "Limpar os arquivos selecionados?",
        description:
          "Esta ação remove caches e temporários. Não é possível desfazer pelo PostFormat.",
        confirmLabel: "Limpar agora",
        danger: true,
        loading: tools.cleaning,
        acknowledgement:
          "Entendo que os itens selecionados serão apagados e que navegadores abertos podem precisar ser fechados.",
        onCancel: () => setConfirmOpen(false),
        onConfirm: () => void run(),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
          className: "space-y-1 text-[10px] text-muted",
          children: selectedCategories.map((category) =>
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "li",
              {
                children: [
                  "· ",
                  CLEANUP_LABELS[category.id],
                  " — ",
                  formatBytes(category.estimatedBytes),
                ],
              },
              category.id,
            ),
          ),
        }),
      }),
    ],
  });
}
