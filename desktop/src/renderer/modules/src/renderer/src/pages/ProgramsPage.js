// src/renderer/src/pages/ProgramsPage.tsx
function ProgramsPage() {
  const { data, reload, install, upgrade, cancelJob, clearError } =
    useProgramsData();
  const [tab, setTab] = (0, import_react.useState)("catalog");
  const [query, setQuery] = (0, import_react.useState)("");
  const [category, setCategory] = (0, import_react.useState)("all");
  const [collectionFilter, setCollectionFilter] = (0, import_react.useState)(
    null,
  );
  const [selected, setSelected] = (0, import_react.useState)([]);
  const [pending, setPending] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const installedNames = (0, import_react.useMemo)(
    () =>
      new Set(
        data.installed.map((program) =>
          normalizeSearchText(program.displayName),
        ),
      ),
    [data.installed],
  );
  const filteredPackages = (0, import_react.useMemo)(() => {
    const normalizedQuery = normalizeSearchText(query);
    const collectionIds = collectionFilter
      ? (data.collections.find(
          (collection) => collection.id === collectionFilter,
        )?.packageIds ?? [])
      : null;
    return data.packages.filter((pkg) => {
      if (category !== "all" && pkg.category !== category) return false;
      if (collectionIds && !collectionIds.includes(pkg.id)) return false;
      if (!normalizedQuery) return true;
      return normalizeSearchText(
        [pkg.name, pkg.publisher, localizedText(pkg.description), pkg.id].join(
          " ",
        ),
      ).includes(normalizedQuery);
    });
  }, [category, collectionFilter, data.collections, data.packages, query]);
  const selectedInTab =
    tab === "updates"
      ? selected.filter((id) =>
          data.upgrades.some((entry) => entry.packageId === id),
        )
      : selected.filter((id) => data.packages.some((pkg) => pkg.id === id));
  const toggle = (id) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };
  const selectCollection = (collectionId) => {
    const collection = data.collections.find(
      (item) => item.id === collectionId,
    );
    if (!collection) return;
    setCollectionFilter(collectionId);
    setTab("catalog");
    setSelected((current) => [
      .../* @__PURE__ */ new Set([...current, ...collection.packageIds]),
    ]);
  };
  const confirmPending = async () => {
    if (!pending) return;
    const action = pending;
    setPending(null);
    setNotice(null);
    if (action.kind === "install") await install(action.ids);
    else await upgrade(action.ids);
    setSelected([]);
  };
  const openStore = async () => {
    try {
      if (
        !(
          await getBridge().app.openExternal(
            "https://apps.microsoft.com/detail/9nblggh4nns1",
          )
        ).ok
      )
        setNotice(
          "Não foi possível abrir a página oficial da Microsoft Store.",
        );
    } catch (cause) {
      setNotice(friendlyBridgeError(cause));
    }
  };
  const tabs = [
    {
      id: "catalog",
      label: "Catálogo",
      count: data.packages.length,
    },
    {
      id: "collections",
      label: "Coleções",
    },
    {
      id: "installed",
      label: "Instalados",
      count: data.installed.length,
    },
    {
      id: "updates",
      label: "Atualizações",
      count: data.upgrades.length,
    },
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-24",
    "data-testid": "programs-page",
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
                children: "Fontes oficiais",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Programas",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Instalações pelo winget com IDs de um catálogo fechado. Nenhum argumento livre é aceito; o Windows pode pedir UAC.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "secondary",
            size: "sm",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
              className: "h-3.5 w-3.5",
            }),
            loading: data.loading,
            onClick: () => void reload(),
            children: "Atualizar catálogo",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
        "data-testid": "programs-status",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "flex flex-wrap items-center gap-3 px-4 py-3",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              className: cn(
                "grid h-9 w-9 place-items-center rounded-token-sm border",
                data.status?.wingetAvailable
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-warning/30 bg-warning/10 text-warning",
              ),
              children: data.status?.wingetAvailable
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
                    className: "h-4 w-4",
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "h-4 w-4",
                  }),
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "min-w-0 flex-1",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "text-[11px] font-semibold text-text",
                  children: data.status?.wingetAvailable
                    ? `winget disponível${data.status.wingetVersion ? ` · ${data.status.wingetVersion}` : ""}`
                    : "winget não encontrado",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "mt-0.5 text-[10px] text-muted",
                  children: data.status?.wingetAvailable
                    ? "Catálogo oficial validado. Instalações só começam com confirmação."
                    : "Obtenha o App Installer pela Microsoft Store oficial. O PostFormat não instala fontes externas.",
                }),
              ],
            }),
            !data.status?.wingetAvailable
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                  variant: "secondary",
                  size: "sm",
                  icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, {
                    className: "h-3.5 w-3.5",
                  }),
                  onClick: () => void openStore(),
                  children: "Abrir Microsoft Store",
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                  tone: "success",
                  className: "normal-case tracking-normal",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                      className: "h-3 w-3",
                    }),
                    " IDs oficiais",
                  ],
                }),
          ],
        }),
      }),
      data.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-2.5 text-[11px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                children: data.error,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                onClick: clearError,
                "aria-label": "Fechar erro",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      notice
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className:
              "rounded-token border border-border/60 bg-elevated/25 px-4 py-2 text-[10px] text-muted",
            children: notice,
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className:
          "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/50 p-1",
        children: tabs.map((item) =>
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              "data-testid": `programs-tab-${item.id}`,
              "aria-pressed": tab === item.id,
              onClick: () => {
                setTab(item.id);
                setSelected([]);
                setCollectionFilter(null);
              },
              className: cn(
                "rounded-token-sm px-3 py-1.5 text-[10px] font-medium transition-colors",
                tab === item.id
                  ? "bg-primary/15 text-text ring-1 ring-primary/30"
                  : "text-muted hover:bg-elevated/50 hover:text-text",
              ),
              children: [
                item.label,
                item.count !== void 0
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: "ml-1.5 font-mono text-[9px] text-muted",
                      children: item.count,
                    })
                  : null,
              ],
            },
            item.id,
          ),
        ),
      }),
      tab === "catalog" || tab === "updates" || tab === "installed"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex min-w-0 flex-1 items-center gap-2 rounded-token-sm border border-border/70 bg-elevated/35 px-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
                    className: "h-3.5 w-3.5 text-muted",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                    value: query,
                    onChange: (event) => setQuery(event.target.value),
                    placeholder: "Buscar programa…",
                    "aria-label": "Buscar programa",
                    "data-testid": "programs-search",
                    className:
                      "h-9 min-w-0 flex-1 bg-transparent text-[11px] text-text outline-none placeholder:text-muted/60",
                  }),
                ],
              }),
              tab === "catalog"
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    import_jsx_runtime.Fragment,
                    {
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
                          value: category,
                          onChange: (event) => setCategory(event.target.value),
                          "aria-label": "Filtrar categoria",
                          className:
                            "h-9 rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "option",
                              {
                                value: "all",
                                children: "Todas as categorias",
                              },
                            ),
                            Object.entries(PROGRAM_CATEGORY_LABELS).map(
                              ([value, label]) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value,
                                    children: label,
                                  },
                                  value,
                                ),
                            ),
                          ],
                        }),
                        collectionFilter
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "button",
                              {
                                type: "button",
                                onClick: () => setCollectionFilter(null),
                                className:
                                  "flex h-9 items-center gap-1 rounded-token-sm px-2 text-[10px] text-primary",
                                children: [
                                  "coleção: ",
                                  collectionFilter,
                                  " ",
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    X,
                                    { className: "h-3 w-3" },
                                  ),
                                ],
                              },
                            )
                          : null,
                      ],
                    },
                  )
                : null,
            ],
          })
        : null,
      data.job
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WingetJobPanel, {
            job: data.job,
            onCancel: () => void cancelJob(),
          })
        : null,
      tab === "catalog"
        ? data.loading
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className: "grid gap-2 lg:grid-cols-2",
              children: Array.from({ length: 6 }, (_, index) =>
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  Skeleton,
                  { className: "h-28 w-full" },
                  index,
                ),
              ),
            })
          : filteredPackages.length === 0
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
                  className: "h-5 w-5",
                }),
                title: "Nenhum programa encontrado",
                description:
                  "Ajuste a busca ou a categoria. O catálogo é fechado e usa IDs oficiais do winget.",
              })
            : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "grid gap-2 lg:grid-cols-2",
                children: filteredPackages.map((pkg) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    ProgramCard,
                    {
                      pkg,
                      selected: selected.includes(pkg.id),
                      installed: installedNames.has(
                        normalizeSearchText(pkg.name),
                      ),
                      onToggle: () => toggle(pkg.id),
                    },
                    pkg.id,
                  ),
                ),
              })
        : null,
      tab === "collections"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "grid gap-3 md:grid-cols-2 xl:grid-cols-3",
            children: data.collections.map((collection) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                Card,
                {
                  className: "p-4",
                  "data-testid": `programs-collection-${collection.id}`,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-[12px] font-semibold text-text",
                      children: localizedText(collection.name),
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "mt-1 text-[10px] leading-relaxed text-muted",
                      children: localizedText(collection.description),
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                      className:
                        "mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted",
                      children: [collection.packageIds.length, " programas"],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "mt-2 space-y-0.5",
                      children: [
                        collection.packageIds.slice(0, 5).map((id) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "p",
                            {
                              className:
                                "truncate font-mono text-[9px] text-muted",
                              children: ["· ", id],
                            },
                            id,
                          ),
                        ),
                        collection.packageIds.length > 5
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                              className: "text-[9px] text-muted",
                              children: [
                                "+ ",
                                collection.packageIds.length - 5,
                              ],
                            })
                          : null,
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      variant: "secondary",
                      size: "sm",
                      className: "mt-3 w-full",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        Download,
                        { className: "h-3.5 w-3.5" },
                      ),
                      onClick: () => selectCollection(collection.id),
                      children: "Selecionar e ver no catálogo",
                    }),
                  ],
                },
                collection.id,
              ),
            ),
          })
        : null,
      tab === "installed"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className: "divide-y divide-border/50",
              children: data.loadingInstalled
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-2 p-4",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-3 w-full",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-3 w-2/3",
                      }),
                    ],
                  })
                : data.installed.length === 0
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className: "p-5",
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        EmptyState,
                        {
                          icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Package,
                            { className: "h-5 w-5" },
                          ),
                          title: "Lista de instalados indisponível",
                          description:
                            "A leitura do registro pode ter falhado. Nenhum programa é alterado só por listar.",
                        },
                      ),
                    })
                  : data.installed
                      .filter((program) =>
                        normalizeSearchText(program.displayName).includes(
                          normalizeSearchText(query),
                        ),
                      )
                      .slice(0, 300)
                      .map((program) =>
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          "div",
                          {
                            className: "flex items-center gap-3 px-4 py-2.5",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Package,
                                { className: "h-4 w-4 shrink-0 text-muted" },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "div",
                                {
                                  className: "min-w-0 flex-1",
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "p",
                                      {
                                        className:
                                          "truncate text-[11px] font-medium text-text",
                                        children: program.displayName,
                                      },
                                    ),
                                    /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsxs)("p", {
                                      className:
                                        "truncate text-[9px] text-muted",
                                      children: [
                                        program.publisher ??
                                          "Fabricante desconhecido",
                                        program.version
                                          ? ` · ${program.version}`
                                          : "",
                                      ],
                                    }),
                                  ],
                                },
                              ),
                              program.estimatedSizeMb !== null
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      className:
                                        "font-mono text-[9px] text-muted",
                                      children: [
                                        formatNumber(program.estimatedSizeMb),
                                        " MB",
                                      ],
                                    },
                                  )
                                : null,
                            ],
                          },
                          program.id,
                        ),
                      ),
            }),
          })
        : null,
      tab === "updates"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
            children: data.loadingUpgrades
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "space-y-2 p-4",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                      className: "h-3 w-full",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                      className: "h-3 w-2/3",
                    }),
                  ],
                })
              : data.upgrades.length === 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "p-5",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      EmptyState,
                      {
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          RefreshCw,
                          { className: "h-5 w-5" },
                        ),
                        title: "Nenhuma atualização listada",
                        description:
                          "O winget pode exigir aceite da fonte na primeira execução. O atualizador completo com agendamento chega na Fase 10.",
                      },
                    ),
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "divide-y divide-border/50",
                    children: data.upgrades.map((entry) =>
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "label",
                        {
                          className: "flex items-center gap-3 px-4 py-2.5",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "input",
                              {
                                type: "checkbox",
                                checked: selected.includes(entry.packageId),
                                onChange: () => toggle(entry.packageId),
                                className:
                                  "accent-[rgb(var(--pf-primary-rgb))]",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "min-w-0 flex-1",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "truncate text-[11px] font-medium text-text",
                                      children: entry.displayName,
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "p",
                                    {
                                      className:
                                        "font-mono text-[9px] text-muted",
                                      children: [
                                        entry.packageId,
                                        " · ",
                                        entry.currentVersion,
                                        " → ",
                                        entry.availableVersion,
                                      ],
                                    },
                                  ),
                                ],
                              },
                            ),
                          ],
                        },
                        entry.packageId,
                      ),
                    ),
                  }),
          })
        : null,
      selectedInTab.length > 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "sticky bottom-4 z-20 flex items-center gap-3 rounded-token border border-primary/40 bg-surface/95 px-4 py-3 shadow-token backdrop-blur-2xl",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "min-w-0 flex-1 text-[11px] font-semibold text-text",
                children: [
                  selectedInTab.length,
                  " programa",
                  selectedInTab.length === 1 ? "" : "s",
                  " selecionado",
                  selectedInTab.length === 1 ? "" : "s",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
                onClick: () => setSelected([]),
                children: "Limpar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                variant: "primary",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
                  className: "h-3.5 w-3.5",
                }),
                loading: data.starting,
                "data-testid": "programs-install",
                onClick: () =>
                  setPending({
                    kind: tab === "updates" ? "upgrade" : "install",
                    ids: selectedInTab,
                  }),
                children: [
                  tab === "updates" ? "Atualizar" : "Instalar",
                  " ",
                  selectedInTab.length,
                ],
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ConfirmDialog, {
        open: pending !== null,
        title:
          pending?.kind === "upgrade"
            ? "Atualizar programas?"
            : "Instalar programas?",
        description:
          "O winget será chamado com IDs fixos do catálogo, sem argumentos livres. O Windows pode pedir UAC.",
        confirmLabel:
          pending?.kind === "upgrade" ? "Atualizar agora" : "Instalar agora",
        loading: data.starting,
        acknowledgement:
          "Entendo que os programas serão baixados de fontes oficiais e instalados neste PC.",
        onCancel: () => setPending(null),
        onConfirm: () => void confirmPending(),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "max-h-52 space-y-1 overflow-y-auto",
            children: (pending?.ids ?? []).map((id) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "p",
                {
                  className: "font-mono text-[10px] text-text",
                  children: id,
                },
                id,
              ),
            ),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-2 text-[10px] text-muted",
            children:
              "Não há garantia de instalação silenciosa; alguns instaladores ainda mostram interface.",
          }),
        ],
      }),
    ],
  });
}
