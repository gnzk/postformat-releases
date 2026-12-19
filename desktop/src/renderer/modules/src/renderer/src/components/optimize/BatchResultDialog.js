// src/renderer/src/components/optimize/BatchResultDialog.tsx
var STEP_META = {
  planned: {
    label: "Planejado",
    tone: "neutral",
  },
  applied: {
    label: "Aplicado",
    tone: "success",
  },
  reverted: {
    label: "Revertido",
    tone: "success",
  },
  skipped: {
    label: "Ignorado",
    tone: "neutral",
  },
  failed: {
    label: "Falhou",
    tone: "danger",
  },
};
function MetricsRow({ label, before, after }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex items-center justify-between gap-2 py-1",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "text-[10px] text-muted",
        children: label,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className: "font-mono text-[10px] text-text",
        children: [
          before,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "text-muted",
            children: "→",
          }),
          " ",
          after,
        ],
      }),
    ],
  });
}
function BatchResultDialog({
  open,
  result,
  views,
  requiresRestart,
  before,
  after,
  scoreBefore,
  scoreAfter,
  onClose,
}) {
  const viewById = new Map(views.map((view) => [view.definition.id, view]));
  const success = result?.success ?? false;
  const isRevertAction =
    result?.action === "revert" ||
    result?.action === "undo-batch" ||
    result?.action === "undo-all";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
    open,
    onClose,
    title: result?.dryRun
      ? "Simulação concluída"
      : success
        ? isRevertAction
          ? "Reversão concluída"
          : "Ajustes aplicados"
        : isRevertAction
          ? "A reversão não foi concluída"
          : "A aplicação não foi concluída",
    description: result?.dryRun
      ? "Nada foi alterado no Windows. Esta é a lista do que seria feito."
      : success
        ? isRevertAction
          ? "Os valores originais foram restaurados usando os snapshots."
          : "Snapshots registrados. Você pode reverter individualmente ou em lote."
        : "O motor parou e reverteu o lote quando possível. Veja os detalhes abaixo.",
    size: "md",
    testId: "batch-result-dialog",
    footer: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
      variant: "primary",
      size: "sm",
      onClick: onClose,
      children: "Fechar",
    }),
    children: result
      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-4",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex flex-wrap items-center gap-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                  tone: result.dryRun ? "info" : success ? "success" : "danger",
                  className: "normal-case tracking-normal",
                  children: result.dryRun
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        import_jsx_runtime.Fragment,
                        {
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              ShieldCheck,
                              { className: "h-3 w-3" },
                            ),
                            " simulação",
                          ],
                        },
                      )
                    : success
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          import_jsx_runtime.Fragment,
                          {
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                CircleCheck,
                                { className: "h-3 w-3" },
                              ),
                              " sucesso",
                            ],
                          },
                        )
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          import_jsx_runtime.Fragment,
                          {
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                CircleX,
                                { className: "h-3 w-3" },
                              ),
                              " falhou",
                            ],
                          },
                        ),
                }),
                result.rolledBack
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                      tone: "warning",
                      className: "normal-case tracking-normal",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
                          className: "h-3 w-3",
                        }),
                        " lote revertido",
                      ],
                    })
                  : null,
                requiresRestart
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                      tone: "warning",
                      className: "normal-case tracking-normal",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
                          className: "h-3 w-3",
                        }),
                        " reinicie para concluir",
                      ],
                    })
                  : null,
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className:
                "divide-y divide-border/50 rounded-token-sm border border-border/60",
              children: result.steps.map((step) => {
                const view = viewById.get(step.tweakId);
                const meta = STEP_META[step.status];
                return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "div",
                  {
                    className: "flex items-start gap-2 px-3 py-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "min-w-0 flex-1",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className:
                              "truncate text-[11px] font-medium text-text",
                            children: view
                              ? localizedText(view.definition.name)
                              : step.tweakId,
                          }),
                          step.error
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                                className:
                                  "mt-0.5 font-mono text-[9px] text-danger",
                                children: step.error.messageKey,
                              })
                            : batchStepMessageText(step.messageKey)
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className: "mt-0.5 text-[9px] text-muted",
                                    children: batchStepMessageText(
                                      step.messageKey,
                                    ),
                                  },
                                )
                              : null,
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "flex shrink-0 items-center gap-2",
                        children: [
                          step.durationMs !== void 0
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "span",
                                {
                                  className: "font-mono text-[9px] text-muted",
                                  children: [
                                    formatNumber(step.durationMs / 1e3, 2),
                                    " s",
                                  ],
                                },
                              )
                            : null,
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                            tone: meta.tone,
                            className: "normal-case tracking-normal",
                            children: meta.label,
                          }),
                        ],
                      }),
                    ],
                  },
                  step.tweakId,
                );
              }),
            }),
            result.restorePoint
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className:
                    "rounded-token-sm border border-border/60 bg-elevated/25 px-3 py-2 text-[10px] leading-relaxed text-muted",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: "font-medium text-text",
                      children: "Ponto de restauração: ",
                    }),
                    result.restorePoint.created
                      ? "criado com sucesso."
                      : result.restorePoint.skippedBecauseRecent
                        ? "já existia um ponto recente; o Windows pode limitar a um por 24 h."
                        : result.restorePoint.error
                          ? `não foi criado (${result.restorePoint.error.messageKey}).`
                          : "não foi criado.",
                  ],
                })
              : null,
            before
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className:
                    "rounded-token-sm border border-border/60 bg-elevated/25 px-3 py-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className:
                        "font-mono text-[9px] uppercase tracking-[0.14em] text-secondary",
                      children: "Antes / depois",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricsRow, {
                      label: "Processos em segundo plano",
                      before: formatNumber(before.backgroundProcesses),
                      after: after
                        ? formatNumber(after.backgroundProcesses)
                        : "—",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricsRow, {
                      label: "RAM em uso",
                      before: `${formatNumber(before.idleRamMb)} MB`,
                      after: after
                        ? `${formatNumber(after.idleRamMb)} MB`
                        : "—",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricsRow, {
                      label: "Serviços ativos",
                      before: formatNumber(before.activeServices),
                      after: after ? formatNumber(after.activeServices) : "—",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricsRow, {
                      label: "Tempo de boot",
                      before: formatDuration(before.bootTimeSeconds),
                      after: after
                        ? formatDuration(after.bootTimeSeconds)
                        : "—",
                    }),
                    scoreBefore
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          MetricsRow,
                          {
                            label: "Pontuação",
                            before: `${scoreBefore.score}/100`,
                            after: scoreAfter ? `${scoreAfter.score}/100` : "—",
                          },
                        )
                      : null,
                  ],
                })
              : null,
            !success && !result.dryRun
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: cn(
                    "flex items-start gap-2 rounded-token-sm border border-warning/30 bg-warning/10 px-3 py-2",
                    "text-[10px] leading-relaxed text-warning",
                  ),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                      className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                      "aria-hidden": "true",
                    }),
                    "Nenhuma alteração silenciosa: itens com falha ficaram registrados no histórico e os snapshots continuam disponíveis.",
                  ],
                })
              : null,
          ],
        })
      : null,
  });
}
