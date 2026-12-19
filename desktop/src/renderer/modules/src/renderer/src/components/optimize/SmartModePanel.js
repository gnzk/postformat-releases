// src/renderer/src/components/optimize/SmartModePanel.tsx
var PROFILE_ACCENTS = {
  gamer: "from-primary/15 to-secondary/5 border-primary/30",
  work: "from-info/15 to-primary/5 border-info/30",
  laptop: "from-success/15 to-info/5 border-success/30",
  balanced: "from-secondary/15 to-accent/5 border-secondary/30",
  maximum: "from-danger/15 to-warning/5 border-danger/30",
};
function sameSelection(a, b) {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}
function riskTone(risk) {
  return RISK_META[risk].tone;
}
function SmartModePanel({ profiles, views, onRefresh }) {
  const mascot = useMascot();
  const [selectedProfileId, setSelectedProfileId] = (0, import_react.useState)(
    "balanced",
  );
  const [plan, setPlan] = (0, import_react.useState)(null);
  const [selectedIds, setSelectedIds] = (0, import_react.useState)([]);
  const [loadingPlan, setLoadingPlan] = (0, import_react.useState)(false);
  const [planError, setPlanError] = (0, import_react.useState)(null);
  const [createRestorePoint, setCreateRestorePoint] = (0,
  import_react.useState)(true);
  const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
  const [applying, setApplying] = (0, import_react.useState)(false);
  const [applyError, setApplyError] = (0, import_react.useState)(null);
  const [resultOpen, setResultOpen] = (0, import_react.useState)(false);
  const [batch, setBatch] = (0, import_react.useState)(null);
  const [before, setBefore] = (0, import_react.useState)(null);
  const [after, setAfter] = (0, import_react.useState)(null);
  const [scoreBefore, setScoreBefore] = (0, import_react.useState)(null);
  const [scoreAfter, setScoreAfter] = (0, import_react.useState)(null);
  const [resultRestart, setResultRestart] = (0, import_react.useState)(false);
  const requestId = (0, import_react.useRef)(0);
  const selectedProfile =
    profiles.find((profile) => profile.id === selectedProfileId) ?? null;
  (0, import_react.useEffect)(() => {
    if (profiles.length === 0) return;
    if (!profiles.some((profile) => profile.id === selectedProfileId)) {
      const preferred =
        profiles.find((profile) => profile.id === "balanced") ?? profiles[0];
      if (preferred) setSelectedProfileId(preferred.id);
    }
  }, [profiles, selectedProfileId]);
  const calculatePlan = (0, import_react.useCallback)(async () => {
    if (!selectedProfileId) return;
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    setLoadingPlan(true);
    setPlanError(null);
    setPlan(null);
    setSelectedIds([]);
    try {
      const result = unwrap(
        await getBridge().recommendation.getPlan(selectedProfileId),
      );
      if (requestId.current !== currentRequest) return;
      setPlan(result);
      setSelectedIds(result.preselectedTweakIds);
    } catch (cause) {
      if (requestId.current === currentRequest)
        setPlanError(friendlyBridgeError(cause));
    } finally {
      if (requestId.current === currentRequest) setLoadingPlan(false);
    }
  }, [selectedProfileId]);
  const viewById = (0, import_react.useMemo)(
    () => new Map(views.map((view) => [view.definition.id, view])),
    [views],
  );
  const toggleTweak = (tweakId) => {
    setSelectedIds((current) =>
      current.includes(tweakId)
        ? current.filter((id) => id !== tweakId)
        : [...current, tweakId],
    );
  };
  const executeApply = async (dryRun) => {
    if (!plan || selectedIds.length === 0) return;
    setConfirmOpen(false);
    setApplying(true);
    setApplyError(null);
    try {
      const bridge = getBridge();
      const usesWholePlan = sameSelection(
        selectedIds,
        plan.preselectedTweakIds,
      );
      setScoreBefore(plan.score);
      if (usesWholePlan) {
        const smart = unwrap(
          await bridge.recommendation.applySmart({
            profileId: plan.profileId,
            dryRun,
            createRestorePoint,
            allowAdvanced: false,
          }),
        );
        setBatch(smart.batch);
        setBefore(smart.before);
        setAfter(smart.after);
        setScoreAfter(smart.scoreAfter);
        setResultRestart(smart.requiresRestart);
      } else {
        const batchResult = unwrap(
          await bridge.tweaks.apply(selectedIds, {
            dryRun,
            createRestorePoint,
            allowAdvanced: false,
            source: "smart-mode",
          }),
        );
        setBatch(batchResult);
        setBefore(null);
        setAfter(null);
        setScoreAfter(null);
        setResultRestart(requiresRestartFor(views, selectedIds));
      }
      setResultOpen(true);
      if (!dryRun) {
        mascot.react("tweak-success");
        mascot.recordAchievement("tweak-applied");
        setPlan(null);
        setSelectedIds([]);
        onRefresh();
      }
    } catch (cause) {
      setApplyError(friendlyBridgeError(cause));
      mascot.react("tweak-error");
    } finally {
      setApplying(false);
    }
  };
  const recommendedAvailable = plan
    ? plan.recommended.filter((item) => item.preselected)
    : [];
  const requiresRestart = requiresRestartFor(views, selectedIds);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4",
    "data-testid": "smart-mode-panel",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        className:
          "relative overflow-hidden rounded-token-lg border border-primary/30 bg-surface/60 p-5 shadow-token backdrop-blur-2xl",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "pf-hero-glow",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "max-w-2xl",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "primary",
                    className: "normal-case tracking-normal",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                        className: "h-3 w-3",
                      }),
                      " Modo Inteligente",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                    className:
                      "mt-3 font-display text-2xl font-semibold tracking-tight text-text",
                    children: "O PC decide com você, não no seu lugar.",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-1 text-[11px] leading-relaxed text-muted",
                    children:
                      "O plano mostra cada ajuste, o risco e as exclusões. Avançados e irreversíveis ficam fora automaticamente; você pode aplicá-los manualmente com aceite na aba de ajustes.",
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
                      " snapshots",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "neutral",
                    className: "normal-case tracking-normal",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, {
                        className: "h-3 w-3",
                      }),
                      " reversível",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "warning",
                    className: "normal-case tracking-normal",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        TriangleAlert,
                        { className: "h-3 w-3" },
                      ),
                      " nada automático",
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-2 sm:grid-cols-2 xl:grid-cols-5",
        children:
          profiles.length === 0
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "sm:col-span-2 xl:col-span-5",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  Skeleton,
                  { className: "h-24 w-full" },
                ),
              })
            : profiles.map((profile) => {
                const active = profile.id === selectedProfileId;
                return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "button",
                  {
                    type: "button",
                    "data-testid": `smart-profile-${profile.id}`,
                    "aria-pressed": active,
                    onClick: () => {
                      setSelectedProfileId(profile.id);
                      setPlan(null);
                      setSelectedIds([]);
                      setPlanError(null);
                    },
                    className: cn(
                      "rounded-token border bg-gradient-to-br p-3 text-left transition-all",
                      active
                        ? `border-primary/60 shadow-token-glow ${PROFILE_ACCENTS[profile.id] ?? ""}`
                        : "border-border/60 from-elevated/20 to-transparent hover:border-primary/30",
                    ),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[12px] font-semibold text-text",
                        children: localizedText(profile.name),
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-1 line-clamp-3 text-[10px] leading-relaxed text-muted",
                        children: localizedText(profile.description),
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-muted",
                        children: profileRiskCeilingLabel(profile.riskCeiling),
                      }),
                    ],
                  },
                  profile.id,
                );
              }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "primary",
            size: "md",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
              className: "h-4 w-4",
            }),
            loading: loadingPlan,
            disabled: !selectedProfile || profiles.length === 0,
            "data-testid": "smart-calculate",
            onClick: () => void calculatePlan(),
            children: "Calcular plano recomendado",
          }),
          plan
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "md",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-4 w-4",
                }),
                onClick: () => void calculatePlan(),
                disabled: loadingPlan,
                children: "Recalcular",
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "text-[10px] text-muted",
            children:
              "Somente leitura até você confirmar. O plano exclui incompatíveis, irreversíveis e avançados.",
          }),
        ],
      }),
      planError
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "rounded-token border border-danger/30 bg-danger/10 px-4 py-3 text-[11px] text-danger",
            children: [
              "Não foi possível montar o plano: ",
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "font-mono",
                children: planError,
              }),
            ],
          })
        : null,
      loadingPlan
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "space-y-2 rounded-token border border-border/70 bg-surface/50 p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                className: "h-5 w-1/3",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                className: "h-16 w-full",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                className: "h-16 w-full",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[10px] text-muted",
                children: "Lendo hardware, estado e compatibilidade…",
              }),
            ],
          })
        : null,
      plan && !loadingPlan
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
            className:
              "rounded-token border border-border/70 bg-surface/55 p-4 shadow-token backdrop-blur-xl",
            children: [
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
                        children: "Pontuação atual",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-0.5 font-display text-xl font-semibold text-text",
                        children: plan.score.score,
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "rounded-token-sm border border-primary/30 bg-primary/10 px-3 py-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "font-mono text-[8px] uppercase tracking-[0.12em] text-primary",
                        children: "Estimada depois",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-0.5 font-display text-xl font-semibold text-text",
                        children: plan.estimatedScoreAfter,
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
                        children: "Selecionados",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-0.5 font-display text-xl font-semibold text-text",
                        children: selectedIds.length,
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
                        children: "Tempo / reinício",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className: "mt-0.5 text-[11px] font-medium text-text",
                        children: [
                          "~",
                          Math.max(
                            1,
                            Math.round(plan.estimatedDurationSec / 60),
                          ),
                          " min ·",
                          " ",
                          requiresRestart ? "reiniciar" : "sem reinício",
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              plan.warnings.length > 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "mt-3 space-y-1",
                    children: plan.warnings.map((warning) =>
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "p",
                        {
                          className:
                            "flex items-center gap-1.5 text-[10px] text-warning",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              CircleAlert,
                              { className: "h-3 w-3 shrink-0" },
                            ),
                            planWarningText(warning),
                          ],
                        },
                        warning.messageKey + JSON.stringify(warning.params),
                      ),
                    ),
                  })
                : null,
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "mt-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className:
                      "font-mono text-[9px] uppercase tracking-[0.16em] text-secondary",
                    children: [
                      "Recomendados para ",
                      localizedText(selectedProfile?.name),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-2 space-y-1.5",
                    children: [
                      plan.recommended.map((item) => {
                        const view = viewById.get(item.tweakId);
                        if (!view) return null;
                        const selectable = item.preselected;
                        const checked = selectedIds.includes(item.tweakId);
                        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          "label",
                          {
                            className: cn(
                              "flex items-start gap-2 rounded-token-sm border px-3 py-2 transition-colors",
                              checked
                                ? "border-primary/40 bg-primary/5"
                                : "border-border/50 bg-elevated/20",
                              selectable ? "cursor-pointer" : "opacity-70",
                            ),
                            "data-testid": `smart-tweak-${item.tweakId}`,
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "input",
                                {
                                  type: "checkbox",
                                  checked,
                                  disabled: !selectable,
                                  onChange: () => toggleTweak(item.tweakId),
                                  className:
                                    "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                                  "aria-label": `Selecionar ${localizedText(view.definition.name)}`,
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "span",
                                {
                                  className: "min-w-0 flex-1",
                                  children: [
                                    /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsxs)("span", {
                                      className:
                                        "flex flex-wrap items-center gap-1.5",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("span", {
                                          className:
                                            "text-[11px] font-medium text-text",
                                          children: localizedText(
                                            view.definition.name,
                                          ),
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(Badge, {
                                          tone: riskTone(item.risk),
                                          className:
                                            "normal-case tracking-normal",
                                          children: RISK_META[item.risk].label,
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(Badge, {
                                          tone: EFFECT_META[item.effect].tone,
                                          className:
                                            "normal-case tracking-normal",
                                          children:
                                            EFFECT_META[item.effect].label,
                                        }),
                                        view.status === "applied"
                                          ? /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)(Badge, {
                                              tone: "success",
                                              className:
                                                "normal-case tracking-normal",
                                              children: "já aplicado",
                                            })
                                          : null,
                                      ],
                                    }),
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "span",
                                      {
                                        className:
                                          "mt-0.5 block text-[9px] leading-relaxed text-muted",
                                        children: item.reasons
                                          .map(recommendationReasonText)
                                          .join(" "),
                                      },
                                    ),
                                  ],
                                },
                              ),
                            ],
                          },
                          item.tweakId,
                        );
                      }),
                      plan.recommended.length === 0
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className:
                              "rounded-token-sm border border-dashed border-border/60 px-3 py-3 text-[10px] text-muted",
                            children:
                              "Nenhum ajuste recomendado para este perfil agora.",
                          })
                        : null,
                    ],
                  }),
                ],
              }),
              plan.exclusions.length > 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
                    className:
                      "mt-3 rounded-token-sm border border-border/60 bg-elevated/20 px-3 py-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
                        className:
                          "cursor-pointer text-[10px] font-medium text-text",
                        children: [
                          "Exclusões do plano (",
                          plan.exclusions.length,
                          ")",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
                        className: "mt-1.5 space-y-1",
                        children: plan.exclusions
                          .slice(0, 12)
                          .map((exclusion) => {
                            const view = viewById.get(exclusion.tweakId);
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
                                          : exclusion.tweakId,
                                        ":",
                                      ],
                                    },
                                  ),
                                  " ",
                                  planExclusionText(exclusion),
                                ],
                              },
                              exclusion.tweakId,
                            );
                          }),
                      }),
                      plan.exclusions.length > 12
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "mt-1 text-[9px] text-muted",
                            children: [
                              "e mais ",
                              plan.exclusions.length - 12,
                              " exclusão(ões).",
                            ],
                          })
                        : null,
                    ],
                  })
                : null,
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "mt-4 flex flex-col gap-3 border-t border-border/50 pt-3 sm:flex-row sm:items-center sm:justify-between",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                    className: "flex items-center gap-2 text-[10px] text-muted",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "checkbox",
                        checked: createRestorePoint,
                        onChange: (event) =>
                          setCreateRestorePoint(event.target.checked),
                        className: "accent-[rgb(var(--pf-primary-rgb))]",
                      }),
                      "Criar ponto de restauração",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex flex-wrap gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "ghost",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          CirclePlay,
                          { className: "h-3.5 w-3.5" },
                        ),
                        loading: applying,
                        disabled: selectedIds.length === 0,
                        "data-testid": "smart-simulate",
                        onClick: () => void executeApply(true),
                        children: "Simular",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                        variant: "primary",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ArrowRight,
                          { className: "h-3.5 w-3.5" },
                        ),
                        loading: applying,
                        disabled:
                          selectedIds.length === 0 ||
                          recommendedAvailable.length === 0,
                        "data-testid": "smart-apply",
                        onClick: () => setConfirmOpen(true),
                        children: [
                          "Aplicar ",
                          selectedIds.length,
                          " ajuste",
                          selectedIds.length === 1 ? "" : "s",
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              applyError
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "mt-2 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
                    children: applyError,
                  })
                : null,
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: confirmOpen,
        title: "Aplicar o plano selecionado?",
        description:
          "O PostFormat vai criar snapshots e, se marcado, tentar um ponto de restauração. O Windows pode pedir UAC.",
        confirmLabel: `Aplicar ${selectedIds.length} ajuste${selectedIds.length === 1 ? "" : "s"}`,
        danger: true,
        loading: applying,
        onCancel: () => setConfirmOpen(false),
        onConfirm: () => void executeApply(false),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-1 text-[10px] leading-relaxed text-muted",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              className: "flex items-center gap-1.5 text-text",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
                  className: "h-3.5 w-3.5 text-success",
                }),
                selectedIds.length,
                " ajuste(s) selecionado(s)",
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              children: requiresRestart
                ? "Pode ser necessário reiniciar para concluir."
                : "Não deve ser necessário reiniciar.",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "text-muted",
              children:
                "Você poderá reverter individualmente ou desfazer o lote no histórico.",
            }),
          ],
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BatchResultDialog, {
        open: resultOpen,
        result: batch,
        views,
        requiresRestart: resultRestart,
        before,
        after,
        scoreBefore,
        scoreAfter,
        onClose: () => setResultOpen(false),
      }),
    ],
  });
}
