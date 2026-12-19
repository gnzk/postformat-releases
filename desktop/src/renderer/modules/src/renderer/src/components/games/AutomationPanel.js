// src/renderer/src/components/games/AutomationPanel.tsx
var DAYS$1 = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
var PROFILE_LABELS$2 = {
  gamer: "Gamer",
  work: "Trabalho",
  laptop: "Notebook",
  balanced: "Equilibrado",
  maximum: "Máximo",
};
function emptyDraft() {
  return {
    name: "",
    enabled: false,
    match: "all",
    conditions: [{ type: "game-running" }],
    actions: [
      {
        type: "set-power-scheme",
        scheme: "high-performance",
      },
    ],
    cooldownSeconds: 300,
  };
}
function defaultCondition(type) {
  switch (type) {
    case "game-running":
      return { type };
    case "power-source":
      return {
        type,
        value: "ac",
      };
    case "time-window":
      return {
        type,
        days: [1, 2, 3, 4, 5],
        from: "18:00",
        to: "23:00",
      };
    case "external-monitor":
      return {
        type,
        connected: true,
      };
    case "network-ssid":
      return {
        type,
        ssid: "",
      };
    default:
      return { type: "game-running" };
  }
}
function defaultAction(type) {
  if (type === "set-appearance-theme")
    return {
      type,
      themePresetId: "neon-purple",
    };
  if (type === "set-optimization-profile")
    return {
      type,
      profileId: "gamer",
    };
  return {
    type: "set-power-scheme",
    scheme: "high-performance",
  };
}
function conditionSummary(condition, games) {
  switch (condition.type) {
    case "game-running":
      return condition.gameId
        ? `Jogo: ${games.find((game) => game.id === condition.gameId)?.name ?? condition.gameId}`
        : "Qualquer jogo em execução";
    case "power-source":
      return condition.value === "ac" ? "Na tomada" : "Na bateria";
    case "time-window":
      return `${condition.from}–${condition.to} (${condition.days.map((day) => DAYS$1[day]).join(", ")})`;
    case "external-monitor":
      return condition.connected
        ? "Monitor externo conectado"
        : "Sem monitor externo";
    case "network-ssid":
      return `Wi-Fi: ${condition.ssid || "(SSID vazio)"}`;
    default:
      return "Condição desconhecida";
  }
}
function actionSummary(action) {
  if (action.type === "set-power-scheme")
    return `Energia: ${AUTOMATION_POWER_SCHEME_LABELS[action.scheme] ?? action.scheme}`;
  if (action.type === "set-appearance-theme")
    return `Tema: ${BUILT_IN_THEME_PRESETS.find((preset) => preset.id === action.themePresetId)?.name["pt-BR"] ?? action.themePresetId}`;
  return `Sugerir perfil: ${PROFILE_LABELS$2[action.profileId]}`;
}
function AutomationPanel({ games }) {
  const automation = useAutomationData();
  const { recordAchievement } = useMascot();
  const {
    evaluate: evaluateRules,
    applyRule: applyRuleAction,
    rules: automationRules,
  } = automation;
  const setPreset = useUiStore((state) => state.setPreset);
  const [editorOpen, setEditorOpen] = (0, import_react.useState)(false);
  const [editingId, setEditingId] = (0, import_react.useState)(null);
  const [draft, setDraft] = (0, import_react.useState)(emptyDraft);
  const [deleteTarget, setDeleteTarget] = (0, import_react.useState)(null);
  const [autoMode, setAutoMode] = (0, import_react.useState)(false);
  const [autoNotice, setAutoNotice] = (0, import_react.useState)(null);
  const [suggestedProfiles, setSuggestedProfiles] = (0, import_react.useState)(
    [],
  );
  const evaluationsByRule = (0, import_react.useMemo)(
    () =>
      new Map(
        automation.evaluations.map((evaluation) => [
          evaluation.ruleId,
          evaluation,
        ]),
      ),
    [automation.evaluations],
  );
  const openCreate = () => {
    setEditingId(null);
    setDraft(emptyDraft());
    setEditorOpen(true);
  };
  const openEdit = (rule) => {
    setEditingId(rule.id);
    setDraft({
      name: rule.name,
      enabled: rule.enabled,
      match: rule.match,
      conditions: rule.conditions,
      actions: rule.actions,
      cooldownSeconds: rule.cooldownSeconds,
    });
    setEditorOpen(true);
  };
  const save = async () => {
    if (
      !draft.name.trim() ||
      draft.conditions.length === 0 ||
      draft.actions.length === 0
    )
      return;
    if (
      await automation.saveRule(
        {
          ...draft,
          name: draft.name.trim(),
        },
        editingId ?? void 0,
      )
    ) {
      if (!editingId) recordAchievement("automation-rule-created");
      setEditorOpen(false);
    }
  };
  const deleteRule = async () => {
    if (!deleteTarget) return;
    await automation.deleteRule(deleteTarget.id);
    setDeleteTarget(null);
  };
  const evaluate = async () => {
    const result = await automation.evaluate();
    setAutoNotice(
      result.some((evaluation) => evaluation.matched)
        ? "Uma ou mais regras correspondem ao contexto atual. Nenhum perfil de otimização é aplicado automaticamente."
        : "Nenhuma regra corresponde ao contexto atual.",
    );
  };
  (0, import_react.useEffect)(() => {
    if (!autoMode) return;
    let cancelled = false;
    const lastApplied = /* @__PURE__ */ new Map();
    const tick = async () => {
      const evaluations = await evaluateRules();
      if (cancelled) return;
      for (const evaluation of evaluations) {
        const rule = automationRules.find(
          (entry) => entry.id === evaluation.ruleId,
        );
        if (!rule?.enabled || !evaluation.matched) continue;
        const now = Date.now();
        if (now - (lastApplied.get(rule.id) ?? 0) < rule.cooldownSeconds * 1e3)
          continue;
        if (!(await applyRuleAction(rule.id)) || cancelled) continue;
        lastApplied.set(rule.id, now);
        const notes = [];
        const suggestions = [];
        for (const action of rule.actions)
          if (action.type === "set-appearance-theme") {
            setPreset(action.themePresetId);
            notes.push("tema alterado");
          } else if (action.type === "set-power-scheme")
            notes.push("plano de energia alterado");
          else suggestions.push(PROFILE_LABELS$2[action.profileId]);
        setSuggestedProfiles(suggestions);
        setAutoNotice(
          `Regra “${rule.name}” acionada${notes.length > 0 ? `: ${notes.join(", ")}` : ""}.${suggestions.length > 0 ? ` Perfil sugerido: ${suggestions.join(", ")} — revise em Otimizar.` : ""}`,
        );
      }
    };
    const timer = setInterval(() => void tick(), 6e4);
    tick();
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [autoMode, evaluateRules, applyRuleAction, automationRules, setPreset]);
  const updateCondition = (index, condition) => {
    setDraft({
      ...draft,
      conditions: draft.conditions.map((entry, entryIndex) =>
        entryIndex === index ? condition : entry,
      ),
    });
  };
  const updateAction = (index, action) => {
    setDraft({
      ...draft,
      actions: draft.actions.map((entry, entryIndex) =>
        entryIndex === index ? action : entry,
      ),
    });
  };
  if (automation.loading && automation.rules.length === 0)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-3",
      "data-testid": "automation-panel",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-32",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-48",
        }),
      ],
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4",
    "data-testid": "automation-panel",
    children: [
      automation.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-start justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-2.5 text-[11px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-start gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "mt-0.5 h-4 w-4 shrink-0",
                  }),
                  " ",
                  automation.error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar erro",
                onClick: automation.clearError,
                children: "×",
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-7",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, {
                    className: "h-4 w-4 text-primary",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Regras automáticas",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "neutral",
                    className: "ml-auto normal-case tracking-normal",
                    children: [automation.rules.length, " regra(s)"],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "secondary",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
                      className: "h-3.5 w-3.5",
                    }),
                    onClick: openCreate,
                    "data-testid": "automation-new-rule",
                    children: "Nova regra",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "p-4",
                children: [
                  automation.rules.length === 0
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          WandSparkles,
                          { className: "h-5 w-5" },
                        ),
                        title: "Nenhuma regra configurada",
                        description:
                          "Regras são desligadas por padrão. Uma regra só executa quando você a habilita. Nunca há scripts livres: só condições e ações da lista do PostFormat.",
                        action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Button,
                          {
                            size: "sm",
                            variant: "secondary",
                            onClick: openCreate,
                            children: "Criar regra",
                          },
                        ),
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "space-y-2",
                        children: automation.rules.map((rule) => {
                          const evaluation = evaluationsByRule.get(rule.id);
                          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "div",
                            {
                              className:
                                "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className:
                                      "flex flex-wrap items-start gap-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("div", {
                                        className: "min-w-0 flex-1",
                                        children: [
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("p", {
                                            className:
                                              "text-[11px] font-medium text-text",
                                            children: rule.name,
                                          }),
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsxs)("p", {
                                            className:
                                              "mt-0.5 text-[9px] text-muted",
                                            children: [
                                              "Se ",
                                              rule.match === "all"
                                                ? "todas"
                                                : "qualquer",
                                              " ·",
                                              " ",
                                              rule.conditions
                                                .map((condition) =>
                                                  conditionSummary(
                                                    condition,
                                                    games,
                                                  ),
                                                )
                                                .join(" / "),
                                            ],
                                          }),
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsxs)("p", {
                                            className:
                                              "mt-0.5 text-[9px] text-muted",
                                            children: [
                                              "Então: ",
                                              rule.actions
                                                .map(actionSummary)
                                                .join(" / "),
                                            ],
                                          }),
                                        ],
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Badge, {
                                        tone: rule.enabled
                                          ? "success"
                                          : "neutral",
                                        className:
                                          "normal-case tracking-normal",
                                        children: rule.enabled
                                          ? "habilitada"
                                          : "desligada",
                                      }),
                                      evaluation?.matched && rule.enabled
                                        ? /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)(Badge, {
                                            tone: "primary",
                                            className:
                                              "normal-case tracking-normal",
                                            children: "corresponde",
                                          })
                                        : null,
                                    ],
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className:
                                      "mt-2 flex flex-wrap items-center gap-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("label", {
                                        className:
                                          "flex items-center gap-1.5 text-[9px] text-muted",
                                        children: [
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("input", {
                                            type: "checkbox",
                                            checked: rule.enabled,
                                            disabled: automation.saving,
                                            onChange: (event) =>
                                              void automation.setRuleEnabled(
                                                rule.id,
                                                event.target.checked,
                                              ),
                                            className:
                                              "accent-[rgb(var(--pf-primary-rgb))]",
                                          }),
                                          "Executar quando as condições baterem",
                                        ],
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("span", {
                                        className:
                                          "font-mono text-[8px] text-muted",
                                        children: [
                                          "cooldown ",
                                          formatNumber(rule.cooldownSeconds, 0),
                                          " s",
                                        ],
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("div", {
                                        className: "ml-auto flex gap-1",
                                        children: [
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)(Button, {
                                            size: "sm",
                                            variant: "ghost",
                                            className: "h-7 px-2 text-[9px]",
                                            icon: /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)(Pencil, {
                                              className: "h-3 w-3",
                                            }),
                                            onClick: () => openEdit(rule),
                                            children: "Editar",
                                          }),
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)(Button, {
                                            size: "sm",
                                            variant: "ghost",
                                            className:
                                              "h-7 px-2 text-[9px] text-danger",
                                            icon: /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)(Trash2, {
                                              className: "h-3 w-3",
                                            }),
                                            onClick: () =>
                                              setDeleteTarget(rule),
                                            children: "Excluir",
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                ),
                              ],
                            },
                            rule.id,
                          );
                        }),
                      }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "mt-4 rounded-token-sm border border-warning/30 bg-warning/10 px-3 py-2 text-[9px] leading-relaxed text-warning",
                    children:
                      "A execução automática só acontece com o PostFormat aberto. Energia é aplicada pelo main; tema é aplicado aqui. Perfis de otimização são apenas sugeridos, porque aplicar tweaks exige revisão explícita.",
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-4 lg:col-span-5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex flex-wrap items-center gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
                        className: "h-4 w-4 text-success",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Contexto atual",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "ghost",
                        className: "ml-auto h-7 px-2 text-[9px]",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          RefreshCw,
                          { className: "h-3 w-3" },
                        ),
                        onClick: () => void evaluate(),
                        "data-testid": "automation-evaluate",
                        children: "Verificar agora",
                      }),
                    ],
                  }),
                  automation.context
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className:
                          "mt-3 grid grid-cols-2 gap-1 text-[10px] text-muted",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            children: [
                              "Energia: ",
                              automation.context.powerSource === "ac"
                                ? "tomada"
                                : "bateria",
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            children: [
                              "Dia: ",
                              DAYS$1[automation.context.dayOfWeek],
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            children: ["Hora: ", automation.context.localTime],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            children: [
                              "Monitor externo: ",
                              automation.context.externalMonitorConnected
                                ? "sim"
                                : "não",
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            className: "col-span-2",
                            children: [
                              "Jogo detectado: ",
                              automation.context.gameRunningId ?? "nenhum",
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            className: "col-span-2",
                            children: [
                              "Wi-Fi: ",
                              automation.context.wifiSsid ?? "não exposto",
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            className: "col-span-2 font-mono text-[8px]",
                            children: [
                              "capturado ",
                              formatDateTime(automation.context.capturedAt),
                            ],
                          }),
                        ],
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-2 text-[10px] text-muted",
                        children: "Contexto indisponível no momento.",
                      }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                        className: "h-4 w-4 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Execução nesta sessão",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                    className:
                      "mt-2 flex items-start gap-2 rounded-token-sm border border-border/60 bg-elevated/20 px-3 py-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "checkbox",
                        checked: autoMode,
                        onChange: (event) => {
                          setAutoMode(event.target.checked);
                          setAutoNotice(null);
                        },
                        className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                        "data-testid": "automation-auto-mode",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className:
                              "block text-[10px] font-medium text-text",
                            children:
                              "Avaliar regras a cada minuto enquanto o app estiver aberto",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className:
                              "mt-0.5 block text-[9px] leading-relaxed text-muted",
                            children:
                              "Respeita o cooldown de cada regra. Ao desligar o app, nada é executado. O histórico de ações fica apenas na memória desta sessão.",
                          }),
                        ],
                      }),
                    ],
                  }),
                  autoNotice
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-2 rounded-token-sm border border-info/30 bg-info/10 px-3 py-2 text-[9px] leading-relaxed text-info",
                        children: autoNotice,
                      })
                    : null,
                  suggestedProfiles.length > 0
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className: "mt-2 text-[9px] text-warning",
                        children: [
                          "Perfis sugeridos: ",
                          suggestedProfiles.join(", "),
                          ". Abra Otimizar para revisar antes de aplicar.",
                        ],
                      })
                    : null,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Regras x ações",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-2 text-[10px] leading-relaxed text-muted",
                    children:
                      "Ações possíveis: plano de energia (aplicado no main), aparência (aplicada na UI) e perfil de otimização (sugestão). Não existe ação de executar comandos, baixar arquivos ou desativar proteções.",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
        open: editorOpen,
        onClose: () => setEditorOpen(false),
        title: editingId ? "Editar regra" : "Nova regra condicional",
        description:
          "“Se isto, então aquilo.” As regras são dados validados; nenhum script é aceito.",
        size: "md",
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          import_jsx_runtime.Fragment,
          {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => setEditorOpen(false),
                children: "Cancelar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "primary",
                size: "sm",
                loading: automation.saving,
                disabled:
                  !draft.name.trim() ||
                  draft.conditions.length === 0 ||
                  draft.actions.length === 0,
                onClick: () => void save(),
                "data-testid": "automation-save-rule",
                children: "Salvar regra",
              }),
            ],
          },
        ),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-4",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "grid gap-3 sm:grid-cols-[1.4fr_0.8fr]",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className:
                        "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                      children: "Nome da regra",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: draft.name,
                      maxLength: 60,
                      onChange: (event) =>
                        setDraft({
                          ...draft,
                          name: event.target.value,
                        }),
                      placeholder: "Ex.: Modo foco à noite",
                      className:
                        "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className:
                        "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                      children: "Cooldown (segundos)",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "number",
                      min: 0,
                      max: 86400,
                      value: draft.cooldownSeconds,
                      onChange: (event) =>
                        setDraft({
                          ...draft,
                          cooldownSeconds: Number(event.target.value),
                        }),
                      className:
                        "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                    }),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "grid gap-2 sm:grid-cols-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "flex items-center gap-2 text-[10px] text-text",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "checkbox",
                      checked: draft.enabled,
                      onChange: (event) =>
                        setDraft({
                          ...draft,
                          enabled: event.target.checked,
                        }),
                      className: "accent-[rgb(var(--pf-primary-rgb))]",
                    }),
                    "Habilitar ao salvar",
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className:
                        "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                      children: "Correspondência",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
                      value: draft.match,
                      onChange: (event) =>
                        setDraft({
                          ...draft,
                          match: event.target.value,
                        }),
                      className:
                        "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
                          value: "all",
                          children: "Todas as condições",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
                          value: "any",
                          children: "Qualquer condição",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "flex items-center gap-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className:
                        "text-[9px] uppercase tracking-[0.14em] text-muted",
                      children: "Condições",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      size: "sm",
                      variant: "ghost",
                      className: "ml-auto h-7 px-2 text-[9px]",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
                        className: "h-3 w-3",
                      }),
                      disabled: draft.conditions.length >= 8,
                      onClick: () =>
                        setDraft({
                          ...draft,
                          conditions: [
                            ...draft.conditions,
                            defaultCondition("power-source"),
                          ],
                        }),
                      children: "Adicionar",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "mt-1 space-y-2",
                  children: draft.conditions.map((condition, index) =>
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "div",
                      {
                        className:
                          "rounded-token-sm border border-border/60 bg-elevated/15 p-2.5",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                            className: "flex flex-wrap items-center gap-2",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "select",
                                {
                                  value: condition.type,
                                  onChange: (event) =>
                                    updateCondition(
                                      index,
                                      defaultCondition(event.target.value),
                                    ),
                                  className:
                                    "h-8 rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                  children: [
                                    "game-running",
                                    "power-source",
                                    "time-window",
                                    "external-monitor",
                                    "network-ssid",
                                  ].map((type) =>
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "option",
                                      {
                                        value: type,
                                        children:
                                          automationConditionLabel(type),
                                      },
                                      type,
                                    ),
                                  ),
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Button,
                                {
                                  size: "sm",
                                  variant: "ghost",
                                  className:
                                    "ml-auto h-7 px-2 text-[9px] text-danger",
                                  disabled: draft.conditions.length <= 1,
                                  onClick: () =>
                                    setDraft({
                                      ...draft,
                                      conditions: draft.conditions.filter(
                                        (_, entryIndex) => entryIndex !== index,
                                      ),
                                    }),
                                  children: "Remover",
                                },
                              ),
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                            className: "mt-2",
                            children: [
                              condition.type === "game-running"
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "select",
                                    {
                                      value: condition.gameId ?? "",
                                      onChange: (event) =>
                                        updateCondition(index, {
                                          type: "game-running",
                                          ...(event.target.value
                                            ? { gameId: event.target.value }
                                            : {}),
                                        }),
                                      className:
                                        "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("option", {
                                          value: "",
                                          children: "Qualquer jogo",
                                        }),
                                        games.map((game) =>
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)(
                                            "option",
                                            {
                                              value: game.id,
                                              children: game.name,
                                            },
                                            game.id,
                                          ),
                                        ),
                                      ],
                                    },
                                  )
                                : null,
                              condition.type === "power-source"
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "select",
                                    {
                                      value: condition.value,
                                      onChange: (event) =>
                                        updateCondition(index, {
                                          type: "power-source",
                                          value: event.target.value,
                                        }),
                                      className:
                                        "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("option", {
                                          value: "ac",
                                          children: "Na tomada",
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("option", {
                                          value: "battery",
                                          children: "Na bateria",
                                        }),
                                      ],
                                    },
                                  )
                                : null,
                              condition.type === "external-monitor"
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "select",
                                    {
                                      value: condition.connected ? "yes" : "no",
                                      onChange: (event) =>
                                        updateCondition(index, {
                                          type: "external-monitor",
                                          connected:
                                            event.target.value === "yes",
                                        }),
                                      className:
                                        "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("option", {
                                          value: "yes",
                                          children: "Monitor externo conectado",
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("option", {
                                          value: "no",
                                          children: "Sem monitor externo",
                                        }),
                                      ],
                                    },
                                  )
                                : null,
                              condition.type === "network-ssid"
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "input",
                                    {
                                      value: condition.ssid,
                                      maxLength: 32,
                                      onChange: (event) =>
                                        updateCondition(index, {
                                          type: "network-ssid",
                                          ssid: event.target.value,
                                        }),
                                      placeholder: "Nome exato da rede Wi-Fi",
                                      className:
                                        "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                    },
                                  )
                                : null,
                              condition.type === "time-window"
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "div",
                                    {
                                      className: "space-y-2",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("div", {
                                          className: "flex flex-wrap gap-1",
                                          children: DAYS$1.map(
                                            (day, dayIndex) => {
                                              const selectedDay =
                                                condition.days.includes(
                                                  dayIndex,
                                                );
                                              return /* @__PURE__ */ (0,
                                              import_jsx_runtime.jsx)(
                                                "button",
                                                {
                                                  type: "button",
                                                  onClick: () => {
                                                    const days = selectedDay
                                                      ? condition.days.filter(
                                                          (entry) =>
                                                            entry !== dayIndex,
                                                        )
                                                      : [
                                                          ...condition.days,
                                                          dayIndex,
                                                        ];
                                                    updateCondition(index, {
                                                      ...condition,
                                                      days:
                                                        days.length > 0
                                                          ? days
                                                          : [dayIndex],
                                                    });
                                                  },
                                                  className: cn(
                                                    "h-7 rounded-full border px-2 text-[9px] transition-colors",
                                                    selectedDay
                                                      ? "border-primary/50 bg-primary/15 text-primary"
                                                      : "border-border/60 text-muted",
                                                  ),
                                                  "aria-pressed": selectedDay,
                                                  children: day,
                                                },
                                                day,
                                              );
                                            },
                                          ),
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("div", {
                                          className: "flex items-center gap-2",
                                          children: [
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("input", {
                                              type: "time",
                                              value: condition.from,
                                              onChange: (event) =>
                                                updateCondition(index, {
                                                  ...condition,
                                                  from: event.target.value,
                                                }),
                                              className:
                                                "h-8 rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("span", {
                                              className:
                                                "text-[9px] text-muted",
                                              children: "até",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("input", {
                                              type: "time",
                                              value: condition.to,
                                              onChange: (event) =>
                                                updateCondition(index, {
                                                  ...condition,
                                                  to: event.target.value,
                                                }),
                                              className:
                                                "h-8 rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                            }),
                                          ],
                                        }),
                                      ],
                                    },
                                  )
                                : null,
                            ],
                          }),
                        ],
                      },
                      `${condition.type}-${index}`,
                    ),
                  ),
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "flex items-center gap-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className:
                        "text-[9px] uppercase tracking-[0.14em] text-muted",
                      children: "Ações",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      size: "sm",
                      variant: "ghost",
                      className: "ml-auto h-7 px-2 text-[9px]",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
                        className: "h-3 w-3",
                      }),
                      disabled: draft.actions.length >= 5,
                      onClick: () =>
                        setDraft({
                          ...draft,
                          actions: [
                            ...draft.actions,
                            defaultAction("set-power-scheme"),
                          ],
                        }),
                      children: "Adicionar",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "mt-1 space-y-2",
                  children: draft.actions.map((action, index) =>
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "div",
                      {
                        className:
                          "flex flex-wrap items-center gap-2 rounded-token-sm border border-border/60 bg-elevated/15 p-2.5",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "select",
                            {
                              value: action.type,
                              onChange: (event) =>
                                updateAction(
                                  index,
                                  defaultAction(event.target.value),
                                ),
                              className:
                                "h-8 rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                              children: [
                                "set-power-scheme",
                                "set-appearance-theme",
                                "set-optimization-profile",
                              ].map((type) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: type,
                                    children: automationActionLabel(type),
                                  },
                                  type,
                                ),
                              ),
                            },
                          ),
                          action.type === "set-power-scheme"
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "select",
                                {
                                  value: action.scheme,
                                  onChange: (event) =>
                                    updateAction(index, {
                                      type: "set-power-scheme",
                                      scheme: event.target.value,
                                    }),
                                  className:
                                    "h-8 rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                  children: [
                                    "balanced",
                                    "high-performance",
                                    "power-saver",
                                    "ultimate-performance",
                                  ].map((scheme) =>
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "option",
                                      {
                                        value: scheme,
                                        children:
                                          AUTOMATION_POWER_SCHEME_LABELS[
                                            scheme
                                          ],
                                      },
                                      scheme,
                                    ),
                                  ),
                                },
                              )
                            : null,
                          action.type === "set-appearance-theme"
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "select",
                                {
                                  value: action.themePresetId,
                                  onChange: (event) =>
                                    updateAction(index, {
                                      type: "set-appearance-theme",
                                      themePresetId: event.target.value,
                                    }),
                                  className:
                                    "h-8 rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                  children: BUILT_IN_THEME_PRESETS.map(
                                    (preset) =>
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(
                                        "option",
                                        {
                                          value: preset.id,
                                          children: preset.name["pt-BR"],
                                        },
                                        preset.id,
                                      ),
                                  ),
                                },
                              )
                            : null,
                          action.type === "set-optimization-profile"
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "select",
                                {
                                  value: action.profileId,
                                  onChange: (event) =>
                                    updateAction(index, {
                                      type: "set-optimization-profile",
                                      profileId: event.target.value,
                                    }),
                                  className:
                                    "h-8 rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[10px] text-text outline-none",
                                  children:
                                    OptimizationProfileIdSchema.options.map(
                                      (profileId) =>
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(
                                          "option",
                                          {
                                            value: profileId,
                                            children:
                                              PROFILE_LABELS$2[profileId],
                                          },
                                          profileId,
                                        ),
                                    ),
                                },
                              )
                            : null,
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            size: "sm",
                            variant: "ghost",
                            className:
                              "ml-auto h-7 px-2 text-[9px] text-danger",
                            disabled: draft.actions.length <= 1,
                            onClick: () =>
                              setDraft({
                                ...draft,
                                actions: draft.actions.filter(
                                  (_, entryIndex) => entryIndex !== index,
                                ),
                              }),
                            children: "Remover",
                          }),
                        ],
                      },
                      `${action.type}-${index}`,
                    ),
                  ),
                }),
              ],
            }),
          ],
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: deleteTarget !== null,
        title: "Excluir esta regra?",
        description: "Nada é revertido; a regra apenas deixa de ser avaliada.",
        confirmLabel: "Excluir regra",
        danger: true,
        loading: automation.saving,
        onCancel: () => setDeleteTarget(null),
        onConfirm: () => void deleteRule(),
        children: deleteTarget
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "text-[10px] text-text",
              children: deleteTarget.name,
            })
          : null,
      }),
    ],
  });
}
