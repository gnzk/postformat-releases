// src/renderer/src/components/tools/ProcessPanel.tsx
function knowledgeFor(knowledge, process) {
  if (!process?.knowledgeId) return null;
  return knowledge.find((entry) => entry.id === process.knowledgeId) ?? null;
}
function recommendationLabel(value) {
  switch (value) {
    case "system":
      return "Parte do Windows — não encerrar";
    case "keep":
      return "Manter aberto";
    case "optional":
      return "Opcional";
    case "close-when-gaming":
      return "Pode fechar antes de jogar";
    default:
      return value;
  }
}
function ProcessPanel({ tools }) {
  const [search, setSearch] = (0, import_react.useState)("");
  const [selectedPid, setSelectedPid] = (0, import_react.useState)(null);
  const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
  const { loadProcesses } = tools;
  (0, import_react.useEffect)(() => {
    loadProcesses();
  }, [loadProcesses]);
  const filtered = (0, import_react.useMemo)(() => {
    const query = search.trim().toLowerCase();
    return (
      query
        ? tools.processes.filter(
            (process) =>
              process.name.toLowerCase().includes(query) ||
              (process.displayName ?? "").toLowerCase().includes(query) ||
              (process.publisher ?? "").toLowerCase().includes(query),
          )
        : tools.processes
    ).slice(0, 400);
  }, [search, tools.processes]);
  const selected =
    tools.processes.find((process) => process.pid === selectedPid) ?? null;
  const knowledge = knowledgeFor(tools.knowledge, selected);
  const askTerminate = (process) => {
    setSelectedPid(process.pid);
    setConfirmOpen(true);
  };
  const confirmTerminate = async () => {
    if (!selected) return;
    await tools.terminateProcess(selected.pid);
    setConfirmOpen(false);
    setSelectedPid(null);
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Processos em execução",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: [tools.processes.length, " total"],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "ghost",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                loading: tools.loadingProcesses,
                onClick: () => void tools.loadProcesses(),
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
                  placeholder: "Filtrar por nome, descrição ou fabricante",
                  "aria-label": "Filtrar processos",
                  className:
                    "min-w-0 flex-1 bg-transparent text-[11px] text-text outline-none placeholder:text-muted/70",
                }),
              ],
            }),
          }),
          tools.loadingProcesses && tools.processes.length === 0
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-1 p-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "pb-1 text-[10px] text-muted",
                    children: "Lendo a lista de processos do Windows…",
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
                        ListTree,
                        { className: "h-5 w-5" },
                      ),
                      title: "Nenhum processo corresponde",
                      description:
                        "A lista mostra apenas processos legíveis pelo Windows. Alguns processos de sistema protegidos não aparecem.",
                    },
                  ),
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "max-h-[560px] overflow-y-auto",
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
                                  children: "Processo",
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "th",
                                {
                                  className: "px-2 py-2 font-medium",
                                  children: "RAM",
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "th",
                                {
                                  className: "px-2 py-2 font-medium",
                                  children: "Impacto",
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
                          children: filtered.map((process) =>
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "tr",
                              {
                                onClick: () => setSelectedPid(process.pid),
                                className: cn(
                                  "cursor-pointer border-t border-border/40 transition-colors hover:bg-elevated/30",
                                  selectedPid === process.pid && "bg-primary/5",
                                ),
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "td",
                                    {
                                      className: "max-w-[260px] px-3 py-2",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("div", {
                                          className:
                                            "flex items-center gap-1.5",
                                          children: [
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("span", {
                                              className:
                                                "truncate font-mono text-[10px] text-text",
                                              children: process.name,
                                            }),
                                            process.protected
                                              ? /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  ShieldCheck,
                                                  {
                                                    className:
                                                      "h-3 w-3 shrink-0 text-success",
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
                                            "PID ",
                                            process.pid,
                                            " ·",
                                            " ",
                                            process.displayName ??
                                              process.publisher ??
                                              "sem descrição",
                                          ],
                                        }),
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "td",
                                    {
                                      className:
                                        "whitespace-nowrap px-2 py-2 font-mono text-[9px] text-text",
                                      children: [
                                        formatNumber(process.ramMb),
                                        " MB",
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "td",
                                    {
                                      className: "px-2 py-2",
                                      children: /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Badge, {
                                        tone:
                                          process.impact === "high"
                                            ? "danger"
                                            : process.impact === "medium"
                                              ? "warning"
                                              : process.impact === "low"
                                                ? "success"
                                                : "neutral",
                                        className:
                                          "normal-case tracking-normal",
                                        children:
                                          PROCESS_IMPACT_LABELS[process.impact],
                                      }),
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
                                        disabled: process.protected,
                                        onClick: (event) => {
                                          event.stopPropagation();
                                          askTerminate(process);
                                        },
                                        children: "Encerrar",
                                      }),
                                    },
                                  ),
                                ],
                              },
                              process.pid,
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
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "h-4 w-4 text-warning",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Leitura antes de encerrar",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children:
                  "Encerrar um processo pode causar perda de dados, reiniciar a interface do Windows ou falhar uma transação. O PostFormat bloqueia processos centrais e o próprio aplicativo. A CPU por processo não é exibida porque o Windows não fornece uma porcentagem instantânea confiável nesta leitura.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Detalhes",
              }),
              selected === null
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-2 text-[10px] text-muted",
                    children:
                      "Selecione um processo na tabela para ver a recomendação do PostFormat.",
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-3 space-y-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "font-mono text-[11px] text-text",
                            children: selected.name,
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "text-[9px] text-muted",
                            children: [
                              "PID ",
                              selected.pid,
                              " · ",
                              formatNumber(selected.ramMb),
                              " MB",
                            ],
                          }),
                        ],
                      }),
                      knowledge
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            import_jsx_runtime.Fragment,
                            {
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className:
                                      "text-[10px] font-medium text-text",
                                    children: knowledge.displayName,
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className:
                                      "text-[10px] leading-relaxed text-muted",
                                    children: knowledge.description["pt-BR"],
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  Badge,
                                  {
                                    tone:
                                      knowledge.recommendation === "system"
                                        ? "danger"
                                        : "info",
                                    className: "normal-case tracking-normal",
                                    children: recommendationLabel(
                                      knowledge.recommendation,
                                    ),
                                  },
                                ),
                              ],
                            },
                          )
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[10px] leading-relaxed text-muted",
                            children:
                              "Processo sem entrada na base local. Não há recomendação automática; verifique o fabricante antes de encerrar.",
                          }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "danger",
                        className: "w-full",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Skull,
                          { className: "h-3.5 w-3.5" },
                        ),
                        disabled: selected.protected,
                        onClick: () => askTerminate(selected),
                        children: "Encerrar processo",
                      }),
                      selected.protected
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[9px] text-success",
                            children:
                              "Este processo é protegido e a ação está desabilitada.",
                          })
                        : null,
                    ],
                  }),
            ],
          }),
          tools.error
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
                children: phase10ErrorText(tools.error),
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: confirmOpen,
        title: "Encerrar este processo?",
        description:
          "O aplicativo pode perder dados não salvos. O PostFormat não cria snapshot para processos.",
        confirmLabel: "Encerrar processo",
        danger: true,
        loading: tools.terminating,
        acknowledgement:
          "Entendo que encerrar o processo pode causar perda de dados ou instabilidade na sessão.",
        onCancel: () => setConfirmOpen(false),
        onConfirm: () => void confirmTerminate(),
        children: selected
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              className: "font-mono text-[10px] text-text",
              children: [
                selected.name,
                " · PID ",
                selected.pid,
                " · ",
                formatNumber(selected.ramMb),
                " MB",
              ],
            })
          : null,
      }),
    ],
  });
}
