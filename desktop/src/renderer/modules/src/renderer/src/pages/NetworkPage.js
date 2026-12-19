// src/renderer/src/pages/NetworkPage.tsx
function ResultSummary({ result, isLatest, comparison }) {
  const quality = latencyQuality(result.averageMs);
  const verdict = isLatest ? comparison : null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-3",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-start justify-between gap-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[9px] uppercase tracking-[0.16em] text-muted",
                children: isLatest ? "Teste mais recente" : "Teste selecionado",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "mt-0.5 font-display text-4xl font-semibold tracking-tight text-text",
                children: formatMs(result.averageMs),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "mt-1 flex items-center gap-1.5 text-[10px] text-muted",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, {
                    className: "h-3 w-3",
                  }),
                  " ",
                  formatDateTime(result.finishedAt),
                  " ·",
                  " ",
                  result.targets.length,
                  " destino(s)",
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
            tone: quality.tone,
            className: "normal-case tracking-normal",
            children: quality.label,
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid grid-cols-3 gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "rounded-token-sm border border-border/60 bg-elevated/30 px-3 py-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[8px] uppercase tracking-[0.12em] text-muted",
                children: "Jitter",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-0.5 font-mono text-sm text-text",
                children: formatMs(result.jitterMs),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "rounded-token-sm border border-border/60 bg-elevated/30 px-3 py-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[8px] uppercase tracking-[0.12em] text-muted",
                children: "Perda",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-0.5 font-mono text-sm text-text",
                children: formatPercent(result.lossPercent),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "rounded-token-sm border border-border/60 bg-elevated/30 px-3 py-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[8px] uppercase tracking-[0.12em] text-muted",
                children: "Alvos",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-0.5 font-mono text-sm text-text",
                children: result.targets.length,
              }),
            ],
          }),
        ],
      }),
      verdict
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: cn(
              "rounded-token-sm border px-3 py-2 text-[10px] leading-relaxed",
              verdict.verdict === "improved"
                ? "border-success/30 bg-success/10 text-success"
                : verdict.verdict === "worse"
                  ? "border-danger/30 bg-danger/10 text-danger"
                  : "border-border/60 bg-elevated/25 text-muted",
            ),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-center gap-1.5 font-medium",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
                    className: "h-3 w-3",
                  }),
                  " ",
                  comparisonLabel(verdict.verdict),
                ],
              }),
              verdict.averageDeltaMs !== null
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                    className: "mt-0.5 block font-mono text-[9px]",
                    children: [
                      "Δ média ",
                      verdict.averageDeltaMs > 0 ? "+" : "",
                      formatMs(verdict.averageDeltaMs),
                      " · Δ jitter",
                      " ",
                      verdict.jitterDeltaMs !== null
                        ? `${verdict.jitterDeltaMs > 0 ? "+" : ""}${formatMs(verdict.jitterDeltaMs)}`
                        : "—",
                      " ",
                      "· Δ perda",
                      " ",
                      verdict.lossDeltaPercent !== null
                        ? `${verdict.lossDeltaPercent > 0 ? "+" : ""}${formatPercent(verdict.lossDeltaPercent)}`
                        : "—",
                    ],
                  })
                : null,
            ],
          })
        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "text-[10px] text-muted",
            children: isLatest
              ? "Ainda não há um teste anterior para comparar."
              : "Resultados antigos não são comparados com o teste mais recente.",
          }),
    ],
  });
}
function NetworkPage({ onNavigate }) {
  const { recordAchievement } = useMascot();
  const { data, reload, runTest, flushDns } = useNetworkData();
  const { reducedMotion } = useTheme();
  const [targets, setTargets] = (0, import_react.useState)([
    "gateway",
    "cloudflare",
  ]);
  const [pingCount, setPingCount] = (0, import_react.useState)(10);
  const [intervalMs, setIntervalMs] = (0, import_react.useState)(500);
  const [selectedResultId, setSelectedResultId] = (0, import_react.useState)(
    null,
  );
  const selectedResult = (0, import_react.useMemo)(() => {
    if (selectedResultId) {
      const match = data.history.find(
        (result) => result.id === selectedResultId,
      );
      if (match) return match;
    }
    return data.history[0] ?? null;
  }, [data.history, selectedResultId]);
  const latestId = data.history[0]?.id ?? null;
  const toggleTarget = (target) => {
    setTargets((current) =>
      current.includes(target)
        ? current.filter((item) => item !== target)
        : LATENCY_TARGET_ORDER.filter(
            (item) => current.includes(item) || item === target,
          ),
    );
  };
  const handleRun = async () => {
    if (targets.length === 0) return;
    const result = await runTest({
      targets: [...targets],
      pingCount,
      intervalMs,
    });
    if (result) {
      setSelectedResultId(result.id);
      recordAchievement("latency-tested");
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-8",
    "data-testid": "network-page",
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
                children: "Diagnóstico local",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Rede e latência",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Ping real para gateway e alvos públicos, jitter, perda e histórico. O IP do gateway nunca é exibido nem salvo.",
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
                  " somente leitura",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "neutral",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, {
                    className: "h-3 w-3",
                  }),
                  " offline-first",
                ],
              }),
            ],
          }),
        ],
      }),
      data.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-wrap items-center justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-3 text-[11px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "h-4 w-4",
                  }),
                  " ",
                  data.error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => void reload(),
                children: "Tentar novamente",
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "Configurar teste",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-3 p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[11px] font-medium text-text",
                        children: "Destinos",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "mt-1.5 space-y-1",
                        children: LATENCY_TARGET_ORDER.map((target) => {
                          const meta = LATENCY_TARGET_META[target];
                          const checked = targets.includes(target);
                          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className: cn(
                                "flex items-start gap-2 rounded-token-sm border px-2.5 py-1.5 transition-colors",
                                checked
                                  ? "border-primary/40 bg-primary/5"
                                  : "border-border/50 bg-elevated/20",
                              ),
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "input",
                                  {
                                    type: "checkbox",
                                    checked,
                                    onChange: () => toggleTarget(target),
                                    "data-testid": `network-target-option-${target}`,
                                    className:
                                      "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[10px] font-medium text-text",
                                        children: meta.label,
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[9px] text-muted",
                                        children: meta.description,
                                      }),
                                    ],
                                  },
                                ),
                              ],
                            },
                            target,
                          );
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "grid grid-cols-2 gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "block",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "text-[10px] font-medium text-text",
                            children: "Pings por destino",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "select",
                            {
                              value: pingCount,
                              onChange: (event) =>
                                setPingCount(Number(event.target.value)),
                              className:
                                "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                              children: [4, 6, 10, 14, 20].map((count) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: count,
                                    children: count,
                                  },
                                  count,
                                ),
                              ),
                            },
                          ),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "block",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "text-[10px] font-medium text-text",
                            children: "Intervalo",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "select",
                            {
                              value: intervalMs,
                              onChange: (event) =>
                                setIntervalMs(Number(event.target.value)),
                              className:
                                "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                              children: [300, 500, 800, 1e3].map((interval) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "option",
                                  {
                                    value: interval,
                                    children: [interval, " ms"],
                                  },
                                  interval,
                                ),
                              ),
                            },
                          ),
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex flex-col gap-1.5 border-t border-border/50 pt-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "primary",
                        size: "md",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Play,
                          { className: "h-4 w-4" },
                        ),
                        loading: data.testing,
                        disabled: targets.length === 0,
                        onClick: () => void handleRun(),
                        "data-testid": "network-run-test",
                        children: "Testar latência",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "secondary",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          RefreshCw,
                          { className: "h-3.5 w-3.5" },
                        ),
                        loading: data.flushing,
                        onClick: () => void flushDns(),
                        "data-testid": "network-flush-dns",
                        children: "Limpar cache DNS",
                      }),
                      data.flushMessage
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[9px] leading-relaxed text-muted",
                            children: data.flushMessage,
                          })
                        : null,
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "rounded-token-sm border border-border/50 bg-elevated/20 px-2.5 py-2 text-[9px] leading-relaxed text-muted",
                    children:
                      "ICMP pode ser bloqueado por alguns roteadores; o resultado aparece como perda real, sem estimativa inventada. VPNs podem alterar as rotas.",
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-8",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "Resultado",
                  selectedResult
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                        className:
                          "ml-auto font-mono text-[9px] font-normal text-muted",
                        children: formatDateTime(selectedResult.finishedAt),
                      })
                    : null,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "p-4",
                "data-testid": "network-latest-summary",
                children:
                  data.loading && data.history.length === 0
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "space-y-2",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-8 w-32" },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-3 w-48" },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                            className: "grid grid-cols-3 gap-2",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Skeleton,
                                { className: "h-12 w-full" },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Skeleton,
                                { className: "h-12 w-full" },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Skeleton,
                                { className: "h-12 w-full" },
                              ),
                            ],
                          }),
                        ],
                      })
                    : selectedResult
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ResultSummary,
                          {
                            result: selectedResult,
                            isLatest: selectedResult.id === latestId,
                            comparison: data.comparison,
                          },
                        )
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          EmptyState,
                          {
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Wifi,
                              { className: "h-5 w-5" },
                            ),
                            title: "Nenhum teste de latência",
                            description:
                              "Escolha os destinos e rode o primeiro teste. O resultado fica no histórico local.",
                            action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Button,
                              {
                                size: "sm",
                                variant: "primary",
                                icon: /* @__PURE__ */ (0,
                                import_jsx_runtime.jsx)(Play, {
                                  className: "h-3.5 w-3.5",
                                }),
                                loading: data.testing,
                                disabled: targets.length === 0,
                                onClick: () => void handleRun(),
                                children: "Testar agora",
                              },
                            ),
                          },
                        ),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "Amostras do teste selecionado",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "p-4",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  LatencyChart,
                  {
                    result: selectedResult,
                    reducedMotion,
                  },
                ),
              }),
            ],
          }),
          selectedResult
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className:
                  "grid gap-3 sm:grid-cols-2 xl:grid-cols-4 lg:col-span-12",
                children: selectedResult.targets.map((target) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    TargetResultCard,
                    { target },
                    target.targetId,
                  ),
                ),
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-8",
            "data-testid": "network-history",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "Histórico local",
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                    className:
                      "ml-auto font-mono text-[9px] font-normal text-muted",
                    children: [data.history.length, " teste(s)"],
                  }),
                ],
              }),
              data.history.length === 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "px-5 py-4 text-[10px] text-muted",
                    children:
                      "O histórico aparece aqui depois do primeiro teste. Nada é enviado para a nuvem.",
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "max-h-[360px] divide-y divide-border/50 overflow-y-auto",
                    children: data.history.map((result) => {
                      const quality = latencyQuality(result.averageMs);
                      const active = result.id === selectedResult?.id;
                      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "button",
                        {
                          type: "button",
                          "data-testid": `network-history-item-${result.id}`,
                          onClick: () => setSelectedResultId(result.id),
                          className: cn(
                            "flex w-full flex-wrap items-center gap-3 px-5 py-2.5 text-left transition-colors",
                            active ? "bg-primary/10" : "hover:bg-elevated/40",
                          ),
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "span",
                              {
                                className:
                                  "min-w-0 flex-1 text-[10px] text-text",
                                children: [
                                  formatDateTime(result.finishedAt),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      className:
                                        "mt-0.5 block text-[9px] text-muted",
                                      children: [
                                        result.targets.length,
                                        " destino(s)",
                                      ],
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "font-mono text-[11px] text-text",
                                children: formatMs(result.averageMs),
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "span",
                              {
                                className: "font-mono text-[9px] text-muted",
                                children: [
                                  "jitter ",
                                  formatMs(result.jitterMs),
                                  " · perda ",
                                  formatPercent(result.lossPercent),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                              tone: quality.tone,
                              className: "normal-case tracking-normal",
                              children: quality.label,
                            }),
                          ],
                        },
                        result.id,
                      );
                    }),
                  }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "DNS e ajustes",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "space-y-2 p-4 text-[10px] leading-relaxed text-muted",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    children: [
                      "Cloudflare, Google e Quad9 estão disponíveis como ajustes reversíveis na aba",
                      " ",
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
                        className: "text-text",
                        children: "Rede",
                      }),
                      " de Otimizar. Eles alteram os adaptadores ativos e podem ser revertidos pelo snapshot.",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className: "flex items-start gap-1.5",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
                        className: "mt-0.5 h-3 w-3 shrink-0 text-primary",
                      }),
                      "Seleção de adaptador e reset avançado de Winsock/IP ainda não têm tela própria; nada é simulado.",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "secondary",
                    size: "sm",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, {
                      className: "h-3.5 w-3.5",
                    }),
                    onClick: () => onNavigate("optimize"),
                    children: "Abrir Otimizar → aba Rede",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
