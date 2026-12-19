// src/renderer/src/components/tools/UninstallerPanel.tsx
function leftoversFor(scan) {
  return [...scan.folders, ...scan.registryKeys];
}
function UninstallerPanel({ tools }) {
  const [search, setSearch] = (0, import_react.useState)("");
  const [selected, setSelected] = (0, import_react.useState)(null);
  const [uninstallOpen, setUninstallOpen] = (0, import_react.useState)(false);
  const [leftoverSelected, setLeftoverSelected] = (0, import_react.useState)(
    [],
  );
  const [removeOpen, setRemoveOpen] = (0, import_react.useState)(false);
  const { recordAchievement } = useMascot();
  const recordedJob = (0, import_react.useRef)(null);
  const { loadInstalled } = tools;
  (0, import_react.useEffect)(() => {
    const job = tools.uninstallJob;
    if (!job || job.status !== "succeeded" || recordedJob.current === job.id)
      return;
    recordedJob.current = job.id;
    recordAchievement("uninstall-completed");
  }, [recordAchievement, tools.uninstallJob]);
  (0, import_react.useEffect)(() => {
    loadInstalled();
  }, [loadInstalled]);
  (0, import_react.useEffect)(() => {
    setLeftoverSelected([]);
  }, [tools.leftoverScan?.scanId]);
  const filtered = (0, import_react.useMemo)(() => {
    const query = search.trim().toLowerCase();
    if (!query) return tools.installed;
    return tools.installed.filter(
      (app) =>
        app.displayName.toLowerCase().includes(query) ||
        (app.publisher ?? "").toLowerCase().includes(query),
    );
  }, [search, tools.installed]);
  const items = tools.leftoverScan ? leftoversFor(tools.leftoverScan) : [];
  const selectedLeftovers = items.filter((item) =>
    leftoverSelected.includes(item.id),
  );
  const selectableLeftovers = items.filter((item) => !item.requiresElevation);
  const toggleLeftover = (item) => {
    if (item.requiresElevation) return;
    setLeftoverSelected((current) =>
      current.includes(item.id)
        ? current.filter((entry) => entry !== item.id)
        : [...current, item.id],
    );
  };
  const confirmUninstall = async () => {
    if (!selected) return;
    await tools.uninstallApp(selected.id);
    setUninstallOpen(false);
  };
  const confirmRemove = async () => {
    if (!tools.leftoverScan) return;
    await tools.removeLeftovers(tools.leftoverScan.scanId, leftoverSelected);
    setRemoveOpen(false);
    setLeftoverSelected([]);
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageMinus, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Programas instalados",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: tools.installed.length,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "ghost",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                loading: tools.loadingInstalled,
                onClick: () => void tools.loadInstalled(),
                children: "Atualizar",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "border-b border-border/50 p-3",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
              className:
                "flex h-9 items-center gap-2 rounded-token-sm border border-border/70 bg-elevated/35 px-3",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
                  className: "h-3.5 w-3.5 text-muted",
                  "aria-hidden": "true",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                  value: search,
                  onChange: (event) => setSearch(event.target.value),
                  placeholder: "Filtrar programas",
                  "aria-label": "Filtrar programas",
                  className:
                    "min-w-0 flex-1 bg-transparent text-[11px] text-text outline-none placeholder:text-muted/70",
                }),
              ],
            }),
          }),
          tools.loadingInstalled && tools.installed.length === 0
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-1 p-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "pb-1 text-[10px] text-muted",
                    children:
                      "Lendo o registro de desinstalação e correlacionando com o winget…",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                    className: "h-10",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                    className: "h-10",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                    className: "h-10",
                  }),
                ],
              })
            : filtered.length === 0
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "p-4",
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    EmptyState,
                    {
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        PackageMinus,
                        { className: "h-5 w-5" },
                      ),
                      title: "Nenhum programa encontrado",
                      description:
                        "A lista vem do registro de desinstalação e do winget. Programas sem ID winget continuam visíveis apenas para leitura.",
                    },
                  ),
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "max-h-[540px] overflow-y-auto",
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "table",
                    {
                      className: "w-full text-left",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
                          className:
                            "sticky top-0 bg-surface/95 text-[8px] uppercase tracking-[0.12em] text-muted backdrop-blur",
                          children: /* @__PURE__ */ (0,
                          import_jsx_runtime.jsxs)("tr", {
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "th",
                                {
                                  className: "px-3 py-2 font-medium",
                                  children: "Programa",
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "th",
                                {
                                  className: "px-2 py-2 font-medium",
                                  children: "Tamanho",
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "th",
                                { className: "px-3 py-2 font-medium" },
                              ),
                            ],
                          }),
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
                          children: filtered.slice(0, 400).map((app) =>
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "tr",
                              {
                                onClick: () => setSelected(app),
                                className: cn(
                                  "cursor-pointer border-t border-border/40 transition-colors hover:bg-elevated/30",
                                  selected?.id === app.id && "bg-primary/5",
                                ),
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "td",
                                    {
                                      className: "max-w-[360px] px-3 py-2",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("div", {
                                          className:
                                            "flex items-center gap-1.5",
                                          children: [
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("span", {
                                              className:
                                                "truncate text-[10px] font-medium text-text",
                                              children: app.displayName,
                                            }),
                                            app.protected
                                              ? /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  ShieldAlert,
                                                  {
                                                    className:
                                                      "h-3 w-3 shrink-0 text-warning",
                                                    "aria-label": "Protegido",
                                                  },
                                                )
                                              : null,
                                          ],
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("span", {
                                          className:
                                            "mt-0.5 block truncate text-[8px] text-muted",
                                          children: [
                                            app.publisher ??
                                              "fabricante não informado",
                                            app.version
                                              ? ` · v${app.version}`
                                              : "",
                                            app.installDate
                                              ? ` · ${app.installDate}`
                                              : "",
                                          ],
                                        }),
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "td",
                                    {
                                      className:
                                        "whitespace-nowrap px-2 py-2 font-mono text-[9px] text-muted",
                                      children:
                                        app.estimatedSizeMb === null
                                          ? "—"
                                          : `${formatNumber(app.estimatedSizeMb)} MB`,
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "td",
                                    {
                                      className: "px-3 py-2 text-right",
                                      children: /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Button, {
                                        size: "sm",
                                        variant: "ghost",
                                        className:
                                          "h-7 px-2 text-[9px] text-danger",
                                        disabled: app.protected,
                                        onClick: (event) => {
                                          event.stopPropagation();
                                          setSelected(app);
                                          setUninstallOpen(true);
                                        },
                                        children: "Desinstalar",
                                      }),
                                    },
                                  ),
                                ],
                              },
                              app.id,
                            ),
                          ),
                        }),
                      ],
                    },
                  ),
                }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "space-y-4 lg:col-span-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
                    className: "h-4 w-4 text-warning",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Desinstalação segura",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children: [
                  "O PostFormat só chama ",
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "font-mono",
                    children: "winget uninstall",
                  }),
                  " para programas que o próprio winget reconhece. Programas sem ID winget, componentes do Windows e aplicativos protegidos não podem ser removidos por aqui; use Configurações › Aplicativos no Windows.",
                ],
              }),
            ],
          }),
          tools.uninstallJob
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WingetJobPanel, {
                job: tools.uninstallJob,
                onCancel: () => void tools.cancelUninstall(),
              })
            : null,
          selected
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Desinstalador profundo",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-1 text-[10px] text-muted",
                    children: selected.displayName,
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "secondary",
                    className: "mt-3 w-full",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      FolderSearch,
                      { className: "h-3.5 w-3.5" },
                    ),
                    loading: tools.scanningLeftovers,
                    onClick: () => void tools.scanLeftovers(selected.id),
                    "data-testid": "uninstaller-scan-leftovers",
                    children: "Escanear pastas e registro restantes",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-2 text-[9px] leading-relaxed text-muted",
                    children:
                      "É uma leitura. Remover restos exige confirmação, exporta chaves HKCU para backup e envia pastas à Lixeira. Itens de máquina não são removidos sem administrador.",
                  }),
                ],
              })
            : null,
          tools.leftoverScan
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "p-4",
                "data-testid": "uninstaller-leftovers",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        FolderSearch,
                        { className: "h-4 w-4 text-primary" },
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Restos encontrados",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                        tone: "info",
                        className: "ml-auto normal-case tracking-normal",
                        children: items.length,
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className: "mt-1 text-[9px] text-muted",
                    children: [
                      formatDateTime(tools.leftoverScan.createdAt),
                      " · ",
                      tools.leftoverScan.appName,
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "mt-2 max-h-64 space-y-1 overflow-y-auto",
                    children:
                      items.length === 0
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[10px] text-muted",
                            children:
                              "Nenhuma pasta ou chave com nome suficientemente específico foi encontrada.",
                          })
                        : items.map((item) =>
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "label",
                              {
                                className: cn(
                                  "flex items-start gap-2 rounded-token-sm border border-border/50 px-2 py-1.5",
                                  item.requiresElevation && "opacity-60",
                                ),
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "input",
                                    {
                                      type: "checkbox",
                                      checked: leftoverSelected.includes(
                                        item.id,
                                      ),
                                      disabled: item.requiresElevation,
                                      onChange: () => toggleLeftover(item),
                                      className:
                                        "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      className: "min-w-0 flex-1",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("span", {
                                          className:
                                            "block truncate font-mono text-[8px] text-text",
                                          title: item.displayPath,
                                          children: item.displayPath,
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("span", {
                                          className: "text-[8px] text-muted",
                                          children: [
                                            item.kind === "folder"
                                              ? "pasta"
                                              : "chave de registro",
                                            item.estimatedBytes === null
                                              ? ""
                                              : ` · ${formatBytes(item.estimatedBytes)}`,
                                            item.requiresElevation
                                              ? " · requer administrador"
                                              : "",
                                          ],
                                        }),
                                      ],
                                    },
                                  ),
                                ],
                              },
                              item.id,
                            ),
                          ),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-2 flex flex-wrap gap-1",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "ghost",
                        className: "h-6 px-2 text-[9px]",
                        disabled: selectableLeftovers.length === 0,
                        onClick: () =>
                          setLeftoverSelected(
                            selectableLeftovers.map((item) => item.id),
                          ),
                        children: "Selecionar pastas e HKCU",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "ghost",
                        className: "h-6 px-2 text-[9px]",
                        disabled: leftoverSelected.length === 0,
                        onClick: () => setLeftoverSelected([]),
                        children: "Limpar seleção",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                    size: "sm",
                    variant: "danger",
                    className: "mt-2 w-full",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
                      className: "h-3.5 w-3.5",
                    }),
                    disabled: leftoverSelected.length === 0,
                    loading: tools.removingLeftovers,
                    onClick: () => setRemoveOpen(true),
                    "data-testid": "uninstaller-remove-leftovers",
                    children: [
                      "Remover ",
                      leftoverSelected.length,
                      " selecionado(s)",
                    ],
                  }),
                ],
              })
            : null,
          tools.error
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "flex items-start gap-2 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                  }),
                  " ",
                  tools.error,
                ],
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: uninstallOpen,
        title: "Desinstalar este programa?",
        description:
          "O winget executará o desinstalador oficial do fabricante. O PostFormat não apaga pastas de programa por conta própria.",
        confirmLabel: "Desinstalar pelo winget",
        danger: true,
        loading: tools.uninstalling,
        acknowledgement:
          "Entendo que o programa será removido e que aplicativos abertos dele devem ser fechados.",
        onCancel: () => setUninstallOpen(false),
        onConfirm: () => void confirmUninstall(),
        children: selected
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              className: "text-[10px] text-text",
              children: [
                selected.displayName,
                selected.publisher ? ` — ${selected.publisher}` : "",
              ],
            })
          : null,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: removeOpen,
        title: "Remover restos selecionados?",
        description:
          "Pastas vão para a Lixeira. Chaves HKCU são exportadas em .reg antes da remoção. Itens de máquina não entram.",
        confirmLabel: "Remover restos",
        danger: true,
        loading: tools.removingLeftovers,
        acknowledgement:
          "Entendo que pastas serão movidas para a Lixeira e chaves de registro HKCU serão removidas após o backup.",
        onCancel: () => setRemoveOpen(false),
        onConfirm: () => void confirmRemove(),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
          className: "space-y-1 font-mono text-[8px] text-muted",
          children: selectedLeftovers.slice(0, 12).map((item) =>
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "li",
              {
                className: "truncate",
                children: ["· ", item.displayPath],
              },
              item.id,
            ),
          ),
        }),
      }),
    ],
  });
}
