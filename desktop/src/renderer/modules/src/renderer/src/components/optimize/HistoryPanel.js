// src/renderer/src/components/optimize/HistoryPanel.tsx
var ACTION_LABELS = {
  apply: "Aplicação",
  revert: "Reversão",
  "undo-batch": "Desfazer lote",
  "undo-all": "Desfazer tudo",
};
var STATUS_LABELS = {
  succeeded: "Concluído",
  failed: "Falhou",
  "rolled-back": "Revertido",
  partial: "Parcial",
};
function HistoryPanel({ history, views, refreshing, onChanged }) {
  const mascot = useMascot();
  const [confirm, setConfirm] = (0, import_react.useState)(null);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [result, setResult] = (0, import_react.useState)(null);
  const [resultOpen, setResultOpen] = (0, import_react.useState)(false);
  const [exportResult, setExportResult] = (0, import_react.useState)(null);
  const viewById = new Map(views.map((view) => [view.definition.id, view]));
  const executeConfirm = async () => {
    if (!confirm) return;
    setBusy(true);
    setError(null);
    try {
      const bridge = getBridge();
      const batch =
        confirm.kind === "all"
          ? unwrap(await bridge.tweaks.undoAll())
          : unwrap(await bridge.tweaks.undoBatch(confirm.batchId));
      setResult(batch);
      setResultOpen(true);
      setConfirm(null);
      mascot.react("tweak-success");
      mascot.recordAchievement("tweak-reverted");
      onChanged();
    } catch (cause) {
      setError(friendlyBridgeError(cause));
      mascot.react("tweak-error");
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  };
  const exportRecovery = async () => {
    setBusy(true);
    setError(null);
    try {
      const exported = unwrap(await getBridge().tweaks.exportRecovery());
      setExportResult(exported);
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const resultRestart = result
    ? requiresRestartFor(
        views,
        result.steps.map((step) => step.tweakId),
      )
    : false;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4",
    "data-testid": "history-panel",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-col gap-3 border-b border-border/60 px-5 py-3.5 sm:flex-row sm:items-center",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "Histórico e recuperação",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex flex-wrap gap-2 sm:ml-auto",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "secondary",
                    size: "sm",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      Download,
                      { className: "h-3.5 w-3.5" },
                    ),
                    loading: busy,
                    onClick: () => void exportRecovery(),
                    children: "Exportar recuperação",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "danger",
                    size: "sm",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      ArchiveRestore,
                      { className: "h-3.5 w-3.5" },
                    ),
                    disabled: busy || refreshing,
                    onClick: () => setConfirm({ kind: "all" }),
                    children: "Desfazer tudo",
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "px-5 py-3 text-[10px] leading-relaxed text-muted",
            children:
              "A recuperação exporta os valores originais em `.reg`/`.ps1` para desfazer manualmente mesmo sem abrir o app. Ela não altera o Windows agora.",
          }),
          error
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "mx-5 mb-3 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
                children: error,
              })
            : null,
          exportResult
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "mx-5 mb-3 rounded-token-sm border border-success/30 bg-success/10 px-3 py-2 text-[10px] leading-relaxed text-success",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "font-medium",
                    children: "Recuperação exportada.",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "mt-0.5 break-all font-mono text-[9px] text-muted",
                    children: exportResult.directory,
                  }),
                ],
              })
            : null,
        ],
      }),
      history.length === 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
              className: "h-5 w-5",
            }),
            title: "Nenhuma alteração registrada",
            description:
              "Aplicações, reversões e desfazer aparecem aqui com data, lote e resultado. Nada é aplicado automaticamente.",
          })
        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className: "divide-y divide-border/50",
              children: history.map((entry) => {
                const successful = entry.status === "succeeded";
                return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "div",
                  {
                    className: "flex flex-wrap items-center gap-3 px-5 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                        className: cn(
                          "grid h-8 w-8 shrink-0 place-items-center rounded-token-sm border",
                          successful
                            ? "border-success/30 bg-success/10 text-success"
                            : entry.status === "failed"
                              ? "border-danger/30 bg-danger/10 text-danger"
                              : "border-warning/30 bg-warning/10 text-warning",
                        ),
                        children: successful
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              CircleCheck,
                              {
                                className: "h-4 w-4",
                                "aria-hidden": "true",
                              },
                            )
                          : entry.status === "failed"
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                CircleX,
                                {
                                  className: "h-4 w-4",
                                  "aria-hidden": "true",
                                },
                              )
                            : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                RotateCcw,
                                {
                                  className: "h-4 w-4",
                                  "aria-hidden": "true",
                                },
                              ),
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "min-w-0 flex-1",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "text-[11px] font-medium text-text",
                            children: [
                              ACTION_LABELS[entry.action] ?? entry.action,
                              " · ",
                              entry.tweakIds.length,
                              " ajuste",
                              entry.tweakIds.length === 1 ? "" : "s",
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className:
                              "mt-0.5 flex flex-wrap items-center gap-1.5 text-[9px] text-muted",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Clock3,
                                { className: "h-3 w-3" },
                              ),
                              formatDateTime(entry.createdAt),
                              " ·",
                              " ",
                              STATUS_LABELS[entry.status] ?? entry.status,
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "mt-0.5 truncate text-[9px] text-muted",
                            children: [
                              entry.tweakIds
                                .slice(0, 3)
                                .map((id) => {
                                  const view = viewById.get(id);
                                  return view
                                    ? view.definition.name["pt-BR"]
                                    : id;
                                })
                                .join(" · "),
                              entry.tweakIds.length > 3
                                ? ` · +${entry.tweakIds.length - 3}`
                                : "",
                            ],
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                        tone: successful
                          ? "success"
                          : entry.status === "failed"
                            ? "danger"
                            : "warning",
                        className: "normal-case tracking-normal",
                        children: STATUS_LABELS[entry.status] ?? entry.status,
                      }),
                      entry.action === "apply"
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "ghost",
                            size: "sm",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Undo2,
                              { className: "h-3.5 w-3.5" },
                            ),
                            disabled: busy,
                            onClick: () =>
                              setConfirm({
                                kind: "batch",
                                batchId: entry.batchId,
                              }),
                            children: "Desfazer lote",
                          })
                        : null,
                    ],
                  },
                  entry.id,
                );
              }),
            }),
          }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: confirm !== null,
        title:
          confirm?.kind === "all"
            ? "Desfazer todos os ajustes?"
            : "Desfazer este lote?",
        description:
          confirm?.kind === "all"
            ? "Todos os snapshots ativos serão revertidos, do mais recente para o mais antigo."
            : "Somente os ajustes deste lote serão revertidos usando os snapshots originais.",
        confirmLabel: "Desfazer agora",
        danger: true,
        loading: busy,
        acknowledgement:
          "Entendo que o sistema voltará aos valores anteriores e que alterações feitas fora do PostFormat podem impedir uma restauração fiel.",
        onCancel: () => setConfirm(null),
        onConfirm: () => void executeConfirm(),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BatchResultDialog, {
        open: resultOpen,
        result,
        views,
        requiresRestart: resultRestart,
        onClose: () => setResultOpen(false),
      }),
    ],
  });
}
