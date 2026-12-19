// src/renderer/src/pages/OptimizePage.tsx
var TAB_ORDER = Object.freeze([
  "smart",
  "all",
  ...TWEAK_CATEGORY_ORDER,
  "history",
]);
function isCategoryTab(tab) {
  return TWEAK_CATEGORY_ORDER.includes(tab);
}
function tabLabel(tab) {
  if (tab === "smart") return "Inteligente";
  if (tab === "all") return "Todos";
  if (tab === "history") return "Histórico";
  return CATEGORY_META[tab].label;
}
function SummaryTile({ label, value, hint, tone = "neutral" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: cn(
      "rounded-token border px-4 py-3",
      tone === "primary"
        ? "border-primary/30 bg-primary/10"
        : tone === "success"
          ? "border-success/30 bg-success/10"
          : tone === "warning"
            ? "border-warning/30 bg-warning/10"
            : tone === "danger"
              ? "border-danger/30 bg-danger/10"
              : "border-border/60 bg-elevated/25",
    ),
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className:
          "font-mono text-[8px] uppercase tracking-[0.16em] text-muted",
        children: label,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "mt-0.5 font-display text-xl font-semibold text-text",
        children: value,
      }),
      hint
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-0.5 text-[9px] leading-relaxed text-muted",
            children: hint,
          })
        : null,
    ],
  });
}
function TweaksSkeleton() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "grid gap-3 lg:grid-cols-2",
    children: Array.from({ length: 6 }, (_, index) =>
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "div",
        {
          className:
            "space-y-2 rounded-token border border-border/60 bg-surface/50 p-4",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex items-center gap-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                  className: "h-5 w-5 rounded",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                  className: "h-4 w-1/2",
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-3 w-full",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-3 w-3/4",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex gap-1.5",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                  className: "h-5 w-20 rounded-full",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                  className: "h-5 w-20 rounded-full",
                }),
              ],
            }),
          ],
        },
        index,
      ),
    ),
  });
}
function OptimizePage() {
  const mascot = useMascot();
  const { data, reload } = useOptimizeData();
  const { reducedMotion } = useTheme();
  const [tab, setTab] = (0, import_react.useState)("smart");
  const [filters, setFilters] = (0, import_react.useState)(EMPTY_TWEAK_FILTERS);
  const [selection, setSelection] = (0, import_react.useState)([]);
  const [previewIds, setPreviewIds] = (0, import_react.useState)([]);
  const [preview, setPreview] = (0, import_react.useState)(null);
  const [previewOpen, setPreviewOpen] = (0, import_react.useState)(false);
  const [previewLoading, setPreviewLoading] = (0, import_react.useState)(false);
  const [previewError, setPreviewError] = (0, import_react.useState)(null);
  const [applying, setApplying] = (0, import_react.useState)(false);
  const [applyError, setApplyError] = (0, import_react.useState)(null);
  const [revertIds, setRevertIds] = (0, import_react.useState)(null);
  const [revertBusy, setRevertBusy] = (0, import_react.useState)(false);
  const [actionError, setActionError] = (0, import_react.useState)(null);
  const [result, setResult] = (0, import_react.useState)(null);
  const [resultOpen, setResultOpen] = (0, import_react.useState)(false);
  const deferredQuery = (0, import_react.useDeferredValue)(filters.query);
  const activeCategory = isCategoryTab(tab) ? tab : "all";
  const effectiveFilters = (0, import_react.useMemo)(
    () => ({
      ...filters,
      query: deferredQuery,
      category: activeCategory,
    }),
    [activeCategory, deferredQuery, filters],
  );
  const filtered = (0, import_react.useMemo)(
    () => filterTweaks(data.views, effectiveFilters),
    [data.views, effectiveFilters],
  );
  const categoryCounts = (0, import_react.useMemo)(
    () => countTweaksByCategory(data.views),
    [data.views],
  );
  const statusCounts = (0, import_react.useMemo)(
    () => countByStatus(data.views),
    [data.views],
  );
  const selectedViews = (0, import_react.useMemo)(
    () => selectedTweakViews(data.views, selection),
    [data.views, selection],
  );
  const advancedSelected = hasAdvancedRisk(data.views, selection);
  const selectedRequiresRestart = requiresRestartFor(data.views, selection);
  const driftIds = (0, import_react.useMemo)(
    () => data.drift.map((report) => report.tweakId),
    [data.drift],
  );
  const driftNames = (0, import_react.useMemo)(
    () =>
      driftIds.map((id) => {
        const view = data.views.find(
          (candidate) => candidate.definition.id === id,
        );
        return view ? localizedText(view.definition.name) : id;
      }),
    [data.views, driftIds],
  );
  (0, import_react.useEffect)(() => {
    if (data.views.length === 0) return;
    setSelection((current) =>
      current.filter((id) => {
        const view = data.views.find(
          (candidate) => candidate.definition.id === id,
        );
        return view ? isTweakSelectable(view) : false;
      }),
    );
  }, [data.views]);
  const hasLoaded = !data.loading || data.views.length > 0;
  const totalForTab =
    tab === "all"
      ? data.views.length
      : isCategoryTab(tab)
        ? categoryCounts[tab]
        : 0;
  const toggleSelection = (tweakId) => {
    setSelection((current) =>
      current.includes(tweakId)
        ? current.filter((id) => id !== tweakId)
        : [...current, tweakId],
    );
  };
  const requestPreview = async (ids) => {
    if (ids.length === 0) return;
    setPreviewIds(ids);
    setPreviewOpen(true);
    setPreview(null);
    setPreviewError(null);
    setApplyError(null);
    setPreviewLoading(true);
    try {
      const resultPreview = unwrap(
        await getBridge().tweaks.preview(ids, { createRestorePoint: true }),
      );
      setPreview(resultPreview);
    } catch (cause) {
      setPreviewError(friendlyBridgeError(cause));
    } finally {
      setPreviewLoading(false);
    }
  };
  const confirmApply = async (options) => {
    const unsupported = new Set(
      (preview?.unsupported ?? []).map((item) => item.tweakId),
    );
    const idsToApply = previewIds.filter((id) => !unsupported.has(id));
    if (idsToApply.length === 0) return;
    setApplying(true);
    setApplyError(null);
    try {
      const batch = unwrap(
        await getBridge().tweaks.apply(idsToApply, {
          dryRun: false,
          createRestorePoint: options.createRestorePoint,
          allowAdvanced: options.allowAdvanced,
          source: "manual",
        }),
      );
      setResult(batch);
      setResultOpen(true);
      setPreviewOpen(false);
      setSelection([]);
      mascot.react("tweak-success");
      mascot.recordAchievement("tweak-applied");
      await reload();
    } catch (cause) {
      setApplyError(friendlyBridgeError(cause));
      mascot.react("tweak-error");
    } finally {
      setApplying(false);
    }
  };
  const confirmRevert = async () => {
    if (!revertIds) return;
    setRevertBusy(true);
    setActionError(null);
    try {
      const batch = unwrap(
        await getBridge().tweaks.revert([...revertIds], false),
      );
      setResult(batch);
      setResultOpen(true);
      setRevertIds(null);
      mascot.react("tweak-success");
      mascot.recordAchievement("tweak-reverted");
      await reload();
    } catch (cause) {
      setActionError(friendlyBridgeError(cause));
      mascot.react("tweak-error");
      setRevertIds(null);
    } finally {
      setRevertBusy(false);
    }
  };
  const resultRestart = result
    ? requiresRestartFor(
        data.views,
        result.steps.map((step) => step.tweakId),
      )
    : false;
  const renderTabContent = () => {
    if (tab === "smart")
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartModePanel, {
        profiles: data.profiles,
        views: data.views,
        onRefresh: () => void reload(),
      });
    if (tab === "history")
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HistoryPanel, {
        history: data.history,
        views: data.views,
        refreshing: data.refreshing,
        onChanged: () => void reload(),
      });
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-3",
      "data-testid": `optimize-tabpanel-${tab}`,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TweakFiltersBar, {
          filters: {
            ...filters,
            category: activeCategory,
          },
          onChange: (next) => setFilters(next),
          filteredCount: filtered.length,
          totalCount: totalForTab,
        }),
        data.loading && data.views.length === 0
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TweaksSkeleton, {})
          : filtered.length === 0
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                  className: "h-5 w-5",
                }),
                title: "Nenhum ajuste encontrado",
                description:
                  "Ajuste a busca ou os filtros. Ajustes incompatíveis continuam visíveis para explicar o motivo.",
                action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                  variant: "secondary",
                  size: "sm",
                  onClick: () =>
                    setFilters({
                      ...EMPTY_TWEAK_FILTERS,
                      category: activeCategory,
                    }),
                  children: "Limpar filtros",
                }),
              })
            : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "grid gap-3 lg:grid-cols-2",
                children: filtered.map((view, index) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    TweakCard,
                    {
                      view,
                      selected: selection.includes(view.definition.id),
                      onToggle: () => toggleSelection(view.definition.id),
                      onRevert: () => setRevertIds([view.definition.id]),
                      index,
                      reducedMotion,
                    },
                    view.definition.id,
                  ),
                ),
              }),
      ],
    });
  };
  const content = renderTabContent();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-24",
    "data-testid": "optimize-page",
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
                children: "Motor de ajustes",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Otimizar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Cada card mostra o efeito honesto, o risco e o que ganha/perde. Você decide; nada é aplicado sem prévia, snapshot e confirmação.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "success",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                    className: "h-3 w-3",
                  }),
                  " reversível",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "secondary",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                loading: data.refreshing,
                onClick: () => void reload(),
                "data-testid": "optimize-refresh",
                children: "Atualizar estado",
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
                  " Falha ao ler o motor: ",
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
      actionError
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-3 text-[11px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                children: actionError,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar aviso",
                onClick: () => setActionError(null),
                className:
                  "grid h-5 w-5 place-items-center rounded hover:bg-danger/20",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3 w-3",
                }),
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryTile, {
            label: "Pontuação atual",
            value: data.score ? `${data.score.score}/100` : "—",
            hint: data.score
              ? scoreBandLabel(data.score.band)
              : "Lendo hardware e estado…",
            tone: "primary",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryTile, {
            label: "Aplicados",
            value: hasLoaded
              ? `${statusCounts.applied}${statusCounts.partial > 0 ? ` + ${statusCounts.partial}` : ""}`
              : "—",
            hint: hasLoaded
              ? statusCounts.partial > 0
                ? "Aplicados + parciais"
                : "Ajustes com snapshot ativo"
              : "Lendo estado real…",
            tone: "success",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryTile, {
            label: "Disponíveis",
            value: hasLoaded ? statusCounts.available : "—",
            hint: hasLoaded
              ? `${statusCounts.unsupported} incompatíveis neste PC`
              : "Lendo estado real…",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryTile, {
            label: "Desfeitos pelo Windows",
            value: hasLoaded ? driftIds.length : "—",
            hint: data.loadedAt
              ? `Atualizado ${formatDateTime(data.loadedAt)}`
              : "Detectando drift…",
            tone: driftIds.length > 0 ? "warning" : "neutral",
          }),
        ],
      }),
      driftIds.length > 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-col gap-2 rounded-token border border-warning/30 bg-warning/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
            "data-testid": "drift-banner",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-start gap-2 text-[11px] leading-relaxed text-warning",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
                    className: "mt-0.5 h-4 w-4 shrink-0",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
                        children: [driftIds.length, " ajuste(s)"],
                      }),
                      " aplicado(s) foram desfeitos pelo Windows:",
                      " ",
                      driftNames.slice(0, 3).join(", "),
                      driftNames.length > 3
                        ? ` e +${driftNames.length - 3}`
                        : "",
                      ".",
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "secondary",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                disabled: !data.views.some((view) =>
                  driftIds.includes(view.definition.id),
                ),
                onClick: () => void requestPreview(driftIds),
                "data-testid": "optimize-reapply-drift",
                children: "Revisar reaplicação",
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className:
          "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/50 p-1 backdrop-blur-xl",
        role: "tablist",
        "aria-label": "Abas de otimização",
        "data-testid": "optimize-tabs",
        children: TAB_ORDER.map((item) => {
          const active = item === tab;
          const count =
            !hasLoaded || !(active || item === "all" || item === "history")
              ? null
              : item === "all"
                ? data.views.length
                : item === "history"
                  ? data.history.length
                  : isCategoryTab(item)
                    ? categoryCounts[item]
                    : null;
          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": active,
              "data-testid": `optimize-tab-${item}`,
              onClick: () => setTab(item),
              className: cn(
                "shrink-0 rounded-token-sm px-2.5 py-1.5 text-[10px] font-medium transition-colors",
                active
                  ? "bg-primary/15 text-text ring-1 ring-primary/30"
                  : "text-muted hover:bg-elevated/50 hover:text-text",
              ),
              children: [
                tabLabel(item),
                count !== null
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: "ml-1.5 font-mono text-[9px] text-muted",
                      children: count,
                    })
                  : null,
              ],
            },
            item,
          );
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
        mode: "wait",
        initial: false,
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          motion.div,
          {
            initial: reducedMotion
              ? false
              : {
                  opacity: 0,
                  y: 6,
                },
            animate: {
              opacity: 1,
              y: 0,
            },
            exit: reducedMotion
              ? void 0
              : {
                  opacity: 0,
                  y: -4,
                },
            transition: reducedMotion ? { duration: 0 } : { duration: 0.18 },
            role: "tabpanel",
            "aria-label": `Aba ${tabLabel(tab)}`,
            children: content,
          },
          tab,
        ),
      }),
      selection.length > 0 && (tab === "all" || isCategoryTab(tab))
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "sticky bottom-4 z-20 flex flex-col gap-2 rounded-token border border-primary/40 bg-surface/95 px-4 py-3 shadow-token backdrop-blur-2xl sm:flex-row sm:items-center",
            "data-testid": "optimize-selection-bar",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "min-w-0 flex-1",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className: "text-[11px] font-semibold text-text",
                    children: [
                      selectedViews.length,
                      " ajuste",
                      selectedViews.length === 1 ? "" : "s",
                      " selecionado",
                      selectedViews.length === 1 ? "" : "s",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className: "mt-0.5 text-[9px] text-muted",
                    children: [
                      selectedRequiresRestart ? "Pode exigir reinício. " : "",
                      advancedSelected
                        ? "Inclui ajustes avançados: o aceite extra será pedido na prévia."
                        : "A prévia mostra cada mudança antes de aplicar.",
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex shrink-0 items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "ghost",
                    size: "sm",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                      className: "h-3.5 w-3.5",
                    }),
                    onClick: () => setSelection([]),
                    "data-testid": "optimize-clear-selection",
                    children: "Limpar",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "primary",
                    size: "sm",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      Sparkles,
                      { className: "h-3.5 w-3.5" },
                    ),
                    onClick: () => void requestPreview(selection),
                    "data-testid": "optimize-review",
                    children: "Revisar e aplicar",
                  }),
                ],
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TweakApplyDialog, {
        open: previewOpen,
        preview,
        views: data.views,
        selectedIds: previewIds,
        loading: previewLoading,
        applying,
        error: previewError ?? applyError,
        onClose: () => {
          if (!applying) {
            setPreviewOpen(false);
            setPreview(null);
            setApplyError(null);
          }
        },
        onConfirm: (options) => void confirmApply(options),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: revertIds !== null,
        title: "Reverter este ajuste?",
        description:
          "O PostFormat usa o snapshot original para restaurar o valor anterior.",
        confirmLabel: "Reverter agora",
        danger: true,
        loading: revertBusy,
        onCancel: () => setRevertIds(null),
        onConfirm: () => void confirmRevert(),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-1 text-[10px] leading-relaxed text-muted",
          children: [
            revertIds?.map((id) => {
              const view = data.views.find(
                (candidate) => candidate.definition.id === id,
              );
              return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "p",
                {
                  className: "text-text",
                  children: view ? localizedText(view.definition.name) : id,
                },
                id,
              );
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              children:
                "Alterações feitas fora do PostFormat podem impedir uma restauração fiel. Se o estado não for restaurável, nada será alterado.",
            }),
          ],
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BatchResultDialog, {
        open: resultOpen,
        result,
        views: data.views,
        requiresRestart: resultRestart,
        onClose: () => setResultOpen(false),
      }),
    ],
  });
}
