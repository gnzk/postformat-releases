// src/renderer/src/components/optimize/TweakApplyDialog.tsx
function ChangeRow({ change }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex flex-wrap items-center gap-2 rounded-token-sm border border-border/50 bg-elevated/25 px-2.5 py-2",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
        tone: "neutral",
        className: "normal-case tracking-normal",
        children: OPERATION_LABELS[change.operationKind],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "min-w-0 flex-1 truncate text-[10px] text-text",
        title: change.targetLabel,
        children: change.targetLabel,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className:
          "flex min-w-0 items-center gap-1.5 font-mono text-[9px] text-muted",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "max-w-[160px] truncate",
            title: change.before.display,
            children: change.before.display,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
            className: "h-3 w-3 shrink-0 text-primary",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "max-w-[160px] truncate text-text",
            title: change.after.display,
            children: change.after.display,
          }),
        ],
      }),
    ],
  });
}
function TweakApplyDialog({
  open,
  preview,
  views,
  selectedIds,
  loading,
  applying,
  error,
  onClose,
  onConfirm,
}) {
  const [createRestorePoint, setCreateRestorePoint] = (0,
  import_react.useState)(true);
  const [allowAdvanced, setAllowAdvanced] = (0, import_react.useState)(false);
  const [acknowledgedIrreversible, setAcknowledgedIrreversible] = (0,
  import_react.useState)(false);
  const selectedSet = (0, import_react.useMemo)(
    () => new Set(selectedIds),
    [selectedIds],
  );
  const selectedViews = (0, import_react.useMemo)(
    () => views.filter((view) => selectedSet.has(view.definition.id)),
    [selectedSet, views],
  );
  const advancedSelected = hasAdvancedRisk(views, selectedIds);
  (0, import_react.useEffect)(() => {
    if (!open) return;
    setCreateRestorePoint(true);
    setAllowAdvanced(false);
    setAcknowledgedIrreversible(false);
  }, [open, selectedIds]);
  const changesByTweak = (0, import_react.useMemo)(() => {
    const groups = /* @__PURE__ */ new Map();
    for (const change of preview?.changes ?? []) {
      const list = groups.get(change.tweakId) ?? [];
      list.push(change);
      groups.set(change.tweakId, list);
    }
    return groups;
  }, [preview]);
  const viewById = (0, import_react.useMemo)(
    () => new Map(views.map((view) => [view.definition.id, view])),
    [views],
  );
  const irreversibleIds = preview?.irreversibleTweakIds ?? [];
  const hasIrreversible = irreversibleIds.length > 0;
  const hasChanges = (preview?.changes.length ?? 0) > 0;
  const cannotApply =
    loading ||
    applying ||
    !hasChanges ||
    (advancedSelected && !allowAdvanced) ||
    (hasIrreversible && !acknowledgedIrreversible);
  const restorePlan = createRestorePoint
    ? (preview?.restorePointPlan ?? "will-attempt")
    : "disabled-by-user";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
    open,
    onClose,
    title: "Revisar e aplicar",
    description:
      "Nada foi alterado ainda. Confira cada mudança antes de continuar; snapshots são criados automaticamente.",
    size: "lg",
    testId: "apply-dialog",
    closeOnBackdrop: !applying,
    footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      import_jsx_runtime.Fragment,
      {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "sm",
            onClick: onClose,
            disabled: applying,
            children: "Cancelar",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
            variant: "primary",
            size: "sm",
            loading: applying,
            disabled: cannotApply,
            "data-testid": "apply-confirm",
            onClick: () =>
              onConfirm({
                createRestorePoint,
                allowAdvanced,
              }),
            children: [
              "Aplicar ",
              selectedViews.length,
              " ajuste",
              selectedViews.length === 1 ? "" : "s",
            ],
          }),
        ],
      },
    ),
    children: loading
      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-2",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-4 w-2/3",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-12 w-full",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-12 w-full",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "text-[10px] text-muted",
              children: "Lendo o estado real e montando a prévia…",
            }),
          ],
        })
      : preview
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-4",
            children: [
              error
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger",
                    children: error,
                  })
                : null,
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "grid gap-2 sm:grid-cols-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "rounded-token-sm border border-border/60 bg-elevated/30 px-3 py-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "font-mono text-[8px] uppercase tracking-[0.12em] text-muted",
                        children: "Mudanças",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-0.5 font-display text-lg font-semibold text-text",
                        children: preview.changes.length,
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
                        children: "Incompatíveis",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: cn(
                          "mt-0.5 font-display text-lg font-semibold",
                          preview.unsupported.length > 0
                            ? "text-warning"
                            : "text-text",
                        ),
                        children: preview.unsupported.length,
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
                        children: "Reinício",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className:
                          "mt-0.5 flex items-center gap-1 text-[11px] font-medium text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            RotateCcw,
                            { className: "h-3 w-3 text-warning" },
                          ),
                          preview.requiresRestart
                            ? "necessário"
                            : "não necessário",
                        ],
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
                        children: "UAC",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className:
                          "mt-0.5 flex items-center gap-1 text-[11px] font-medium text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            ShieldCheck,
                            { className: "h-3 w-3 text-primary" },
                          ),
                          preview.requiresElevation
                            ? "será solicitado"
                            : "não necessário",
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              preview.unsupported.length > 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "rounded-token-sm border border-warning/30 bg-warning/10 px-3 py-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className:
                          "flex items-center gap-1.5 text-[11px] font-medium text-warning",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            CircleAlert,
                            { className: "h-3.5 w-3.5" },
                          ),
                          " Itens que não serão aplicados",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
                        className: "mt-1 space-y-1",
                        children: preview.unsupported.map((item) => {
                          const view = viewById.get(item.tweakId);
                          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "li",
                            {
                              className:
                                "text-[10px] leading-relaxed text-muted",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    className: "text-text",
                                    children: [
                                      view
                                        ? localizedText(view.definition.name)
                                        : item.tweakId,
                                      ":",
                                    ],
                                  },
                                ),
                                " ",
                                compatibilityIssuesText(item.issues).join(" "),
                              ],
                            },
                            item.tweakId,
                          );
                        }),
                      }),
                    ],
                  })
                : null,
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "font-mono text-[9px] uppercase tracking-[0.16em] text-secondary",
                    children: "Mudanças planejadas",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "mt-2 space-y-3",
                    children: [...changesByTweak.entries()].map(
                      ([tweakId, changes]) => {
                        const view = viewById.get(tweakId);
                        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          "div",
                          {
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "p",
                                {
                                  className:
                                    "mb-1 text-[11px] font-medium text-text",
                                  children: [
                                    view
                                      ? localizedText(view.definition.name)
                                      : tweakId,
                                    /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsxs)("span", {
                                      className:
                                        "ml-2 font-mono text-[9px] font-normal text-muted",
                                      children: [
                                        changes.length,
                                        " mudança",
                                        changes.length === 1 ? "" : "s",
                                      ],
                                    }),
                                  ],
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "div",
                                {
                                  className: "space-y-1.5",
                                  children: changes.map((change) =>
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      ChangeRow,
                                      { change },
                                      `${change.tweakId}-${change.operationIndex}`,
                                    ),
                                  ),
                                },
                              ),
                            ],
                          },
                          tweakId,
                        );
                      },
                    ),
                  }),
                ],
              }),
              hasIrreversible
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className:
                          "flex items-center gap-1.5 text-[11px] font-medium text-danger",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            ShieldAlert,
                            { className: "h-3.5 w-3.5" },
                          ),
                          " Ajustes irreversíveis",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className:
                          "mt-1 text-[10px] leading-relaxed text-muted",
                        children: [
                          irreversibleIds
                            .map((id) => {
                              const view = viewById.get(id);
                              return view
                                ? localizedText(view.definition.name)
                                : id;
                            })
                            .join(", "),
                          ". Não há restauração fiel para estes itens.",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className:
                          "mt-2 flex items-start gap-2 text-[10px] leading-relaxed text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "checkbox",
                            checked: acknowledgedIrreversible,
                            onChange: (event) =>
                              setAcknowledgedIrreversible(event.target.checked),
                            "data-testid": "apply-irreversible-ack",
                            className:
                              "mt-0.5 accent-[rgb(var(--pf-danger-rgb))]",
                          }),
                          "Entendi que estes ajustes não podem ser desfeitos pelo PostFormat.",
                        ],
                      }),
                    ],
                  })
                : null,
              advancedSelected
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                    className:
                      "flex items-start gap-2 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] leading-relaxed text-text",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "checkbox",
                        checked: allowAdvanced,
                        onChange: (event) =>
                          setAllowAdvanced(event.target.checked),
                        "data-testid": "apply-allow-advanced",
                        className: "mt-0.5 accent-[rgb(var(--pf-danger-rgb))]",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "font-medium text-danger",
                            children: "Permitir ajustes avançados",
                          }),
                          " nesta aplicação. Eu li o que cada um ganha e perde e entendo os riscos.",
                        ],
                      }),
                    ],
                  })
                : null,
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "rounded-token-sm border border-border/60 bg-elevated/25 px-3 py-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                    className:
                      "flex items-start gap-2 text-[10px] leading-relaxed text-text",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "checkbox",
                        checked: createRestorePoint,
                        onChange: (event) =>
                          setCreateRestorePoint(event.target.checked),
                        "data-testid": "apply-restore-point",
                        className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                      }),
                      "Criar ponto de restauração antes de aplicar",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "mt-1 pl-5 text-[9px] leading-relaxed text-muted",
                    children: restorePointPlanLabel(restorePlan),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className:
                      "mt-1 flex items-center gap-1 pl-5 text-[9px] text-muted",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
                        className: "h-3 w-3",
                      }),
                      " Snapshots individuais são criados mesmo sem ponto de restauração.",
                    ],
                  }),
                ],
              }),
            ],
          })
        : error
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className:
                "rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] text-danger",
              children: error,
            })
          : null,
  });
}
