// src/renderer/src/components/tools/DuplicatesPanel.tsx
var MAX_SELECTION = 2e3;
function DuplicatesPanel({ tools }) {
  const [rootPath, setRootPath] = (0, import_react.useState)(null);
  const [selected, setSelected] = (0, import_react.useState)([]);
  const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
  const [localError, setLocalError] = (0, import_react.useState)(null);
  const { recordAchievement } = useMascot();
  const files = (0, import_react.useMemo)(() => {
    if (!tools.duplicates) return [];
    return tools.duplicates.groups.flatMap((group) => group.files);
  }, [tools.duplicates]);
  const selectedSet = (0, import_react.useMemo)(
    () => new Set(selected),
    [selected],
  );
  (0, import_react.useEffect)(() => {
    setSelected([]);
  }, [tools.duplicates?.scanId]);
  const pickFolder = async () => {
    setLocalError(null);
    try {
      const picked = unwrap(
        await getBridge().dialogs.pickDirectory({
          title: "Escolher pasta para procurar duplicados",
        }),
      );
      if (!picked) return;
      setRootPath(picked);
      setSelected([]);
      await tools.scanDuplicates(picked);
    } catch (cause) {
      setLocalError(phase10ErrorText(friendlyBridgeError(cause)));
    }
  };
  const toggle = (file) => {
    setSelected((current) =>
      current.includes(file.id)
        ? current.filter((id) => id !== file.id)
        : current.length >= MAX_SELECTION
          ? current
          : [...current, file.id],
    );
  };
  const selectAutomatic = () => {
    setSelected(
      files
        .filter((file) => !file.keepByDefault)
        .slice(0, MAX_SELECTION)
        .map((file) => file.id),
    );
  };
  const recycle = async () => {
    if (!tools.duplicates) return;
    if (await tools.recycleDuplicates(tools.duplicates.scanId, selected))
      recordAchievement("duplicates-recycled");
    setConfirmOpen(false);
    setSelected([]);
  };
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Arquivos duplicados",
              }),
              tools.duplicates
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "info",
                    className: "ml-auto normal-case tracking-normal",
                    children: [tools.duplicates.groups.length, " grupo(s)"],
                  })
                : null,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-3 p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex flex-wrap items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "secondary",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      FolderOpen,
                      { className: "h-3.5 w-3.5" },
                    ),
                    loading: tools.scanningDuplicates,
                    onClick: () => void pickFolder(),
                    "data-testid": "duplicates-pick-folder",
                    children: "Escolher pasta e escanear",
                  }),
                  rootPath
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                        className:
                          "min-w-0 flex-1 truncate font-mono text-[9px] text-muted",
                        title: rootPath,
                        children: rootPath,
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                        className: "text-[10px] text-muted",
                        children:
                          "Escolha uma pasta de dados. Raízes de disco e pastas do Windows são recusadas.",
                      }),
                  tools.duplicates
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "ghost",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          RefreshCw,
                          { className: "h-3.5 w-3.5" },
                        ),
                        disabled: !rootPath,
                        onClick: () => {
                          if (!rootPath) return;
                          setSelected([]);
                          tools.scanDuplicates(rootPath);
                        },
                        children: "Reverificar",
                      })
                    : null,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "flex items-start gap-2 rounded-token-sm border border-info/30 bg-info/10 px-3 py-2 text-[9px] leading-relaxed text-info",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
                    className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                  }),
                  "A varredura compara SHA-256 de arquivos com o mesmo tamanho, até 30 mil arquivos e 4 GB de leitura por execução. Nada é apagado na varredura. A remoção envia arquivos à Lixeira só depois da sua confirmação.",
                ],
              }),
              tools.scanningDuplicates
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "rounded-token border border-border/60 bg-elevated/20 px-4 py-8 text-center",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[11px] font-medium text-text",
                        children: "Calculando hashes…",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-1 text-[9px] text-muted",
                        children:
                          "Em pastas grandes isso pode levar alguns minutos. Você pode trocar de aba; a varredura continua no processo principal.",
                      }),
                    ],
                  })
                : !tools.duplicates
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
                        className: "h-5 w-5",
                      }),
                      title: "Nenhuma varredura nesta sessão",
                      description:
                        "Escolha uma pasta para comparar arquivos por conteúdo. O PostFormat não envia nomes ou hashes para a internet.",
                    })
                  : tools.duplicates.groups.length === 0
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Copy,
                          { className: "h-5 w-5" },
                        ),
                        title: "Nenhum duplicado encontrado",
                        description: `${formatNumber(tools.duplicates.filesScanned, 0)} arquivo(s) examinado(s) de ${formatDateTime(tools.duplicates.startedAt)} a ${formatDateTime(tools.duplicates.finishedAt)}.`,
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "space-y-2",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                            className: "flex flex-wrap items-center gap-2",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "span",
                                {
                                  className: "text-[10px] text-muted",
                                  children: [
                                    formatNumber(
                                      tools.duplicates.filesScanned,
                                      0,
                                    ),
                                    " arquivos ·",
                                    " ",
                                    formatBytes(
                                      tools.duplicates.totalWastedBytes,
                                    ),
                                    " potencialmente recuperáveis",
                                  ],
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Button,
                                {
                                  size: "sm",
                                  variant: "ghost",
                                  className: "ml-auto h-7 px-2 text-[9px]",
                                  onClick: selectAutomatic,
                                  children: "Selecionar excedentes",
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                Button,
                                {
                                  size: "sm",
                                  variant: "danger",
                                  className: "h-7 px-2 text-[9px]",
                                  disabled: selected.length === 0,
                                  loading: tools.recycling,
                                  onClick: () => setConfirmOpen(true),
                                  "data-testid": "duplicates-recycle",
                                  children: ["Lixeira (", selected.length, ")"],
                                },
                              ),
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                            className:
                              "max-h-[520px] space-y-2 overflow-y-auto",
                            children: tools.duplicates.groups.map((group) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "div",
                                {
                                  className:
                                    "rounded-token-sm border border-border/60 bg-elevated/15 p-2.5",
                                  children: [
                                    /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsxs)("div", {
                                      className:
                                        "flex flex-wrap items-center gap-2",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("span", {
                                          className:
                                            "font-mono text-[8px] text-muted",
                                          children: [
                                            group.hash.slice(0, 16),
                                            "…",
                                          ],
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)(Badge, {
                                          tone: "neutral",
                                          className:
                                            "ml-auto normal-case tracking-normal",
                                          children: [
                                            formatBytes(group.sizeBytes),
                                            " cada",
                                          ],
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)(Badge, {
                                          tone: "warning",
                                          className:
                                            "normal-case tracking-normal",
                                          children: [
                                            formatBytes(
                                              group.sizeBytes *
                                                (group.files.length - 1),
                                            ),
                                            " excedentes",
                                          ],
                                        }),
                                      ],
                                    }),
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "div",
                                      {
                                        className: "mt-1.5 space-y-1",
                                        children: group.files.map((file) =>
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsxs)(
                                            "label",
                                            {
                                              className:
                                                "flex items-start gap-2 rounded px-1 py-0.5 hover:bg-elevated/40",
                                              children: [
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  "input",
                                                  {
                                                    type: "checkbox",
                                                    checked: selectedSet.has(
                                                      file.id,
                                                    ),
                                                    onChange: () =>
                                                      toggle(file),
                                                    className:
                                                      "mt-0.5 accent-[rgb(var(--pf-danger-rgb))]",
                                                  },
                                                ),
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsxs)(
                                                  "span",
                                                  {
                                                    className: "min-w-0 flex-1",
                                                    children: [
                                                      /* @__PURE__ */ (0,
                                                      import_jsx_runtime.jsx)(
                                                        "span",
                                                        {
                                                          className:
                                                            "block truncate font-mono text-[8px] text-text",
                                                          title:
                                                            file.displayPath,
                                                          children:
                                                            file.displayPath,
                                                        },
                                                      ),
                                                      /* @__PURE__ */ (0,
                                                      import_jsx_runtime.jsxs)(
                                                        "span",
                                                        {
                                                          className:
                                                            "text-[8px] text-muted",
                                                          children: [
                                                            formatDateTime(
                                                              file.modifiedAt,
                                                            ),
                                                            file.keepByDefault
                                                              ? " · mantido por padrão (mais antigo)"
                                                              : "",
                                                          ],
                                                        },
                                                      ),
                                                    ],
                                                  },
                                                ),
                                              ],
                                            },
                                            file.id,
                                          ),
                                        ),
                                      },
                                    ),
                                  ],
                                },
                                group.hash,
                              ),
                            ),
                          }),
                        ],
                      }),
              localError || tools.error
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
                    children: localError ?? tools.error,
                  })
                : null,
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
                className: "h-4 w-4 text-danger",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Remoção reversível",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-3 p-4 text-[10px] leading-relaxed text-muted",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                children:
                  "Os checks marcados vão para a Lixeira, não são apagados de forma definitiva. Esvaziar a Lixeira continua sendo uma decisão sua.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                children:
                  "O arquivo mais antigo de cada grupo vem marcado como “mantido por padrão”, mas você pode escolher qualquer combinação. Revise os caminhos antes de confirmar.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                children: [
                  "Máximo de ",
                  formatNumber(MAX_SELECTION, 0),
                  " arquivos por remoção. Pastas e links simbólicos nunca entram na varredura.",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "rounded-token-sm border border-warning/30 bg-warning/10 px-3 py-2 text-warning",
                children:
                  "Não remova arquivos de sistema, jogos ou documentos sem saber qual cópia deve ficar.",
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: confirmOpen,
        title: "Mover duplicados para a Lixeira?",
        description:
          "Os arquivos selecionados serão movidos para a Lixeira do Windows.",
        confirmLabel: "Mover para a Lixeira",
        danger: true,
        loading: tools.recycling,
        acknowledgement:
          "Revisei os caminhos e entendo que a Lixeira pode ser esvaziada depois, tornando a remoção definitiva.",
        onCancel: () => setConfirmOpen(false),
        onConfirm: () => void recycle(),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
          className: "text-[10px] text-muted",
          children: [
            selected.length,
            " arquivo(s) selecionado(s). Nada será apagado permanentemente agora.",
          ],
        }),
      }),
    ],
  });
}
