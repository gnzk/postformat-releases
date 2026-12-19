// src/renderer/src/components/games/GameBoosterPanel.tsx
var EMPTY_FORM = {
  gameId: "",
  name: "",
  enabled: true,
  powerScheme: "high-performance",
  closeProcessNames: "",
  pauseMaintenance: true,
  muteNotifications: true,
  overlayEnabled: false,
};
function GameBoosterPanel({ games }) {
  const booster = useGameBoosterData();
  const { recordAchievement, react } = useMascot();
  const lastSession = (0, import_react.useRef)(null);
  const [enabled, setEnabled] = (0, import_react.useState)(true);
  const [editorOpen, setEditorOpen] = (0, import_react.useState)(false);
  const [editingId, setEditingId] = (0, import_react.useState)(null);
  const [form, setForm] = (0, import_react.useState)(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    if (booster.settings) setEnabled(booster.settings.enabled);
  }, [booster.settings]);
  (0, import_react.useEffect)(() => {
    const startedAt = booster.session?.startedAt ?? null;
    if (startedAt && startedAt !== lastSession.current) {
      lastSession.current = startedAt;
      recordAchievement("game-session-started");
      react("game-boost-started");
    } else if (!startedAt && lastSession.current) {
      lastSession.current = null;
      react("game-boost-ended");
    }
  }, [booster.session?.startedAt, react, recordAchievement]);
  const gamesById = (0, import_react.useMemo)(
    () => new Map(games.map((game) => [game.id, game])),
    [games],
  );
  const openCreate = () => {
    const firstGame =
      games.find(
        (game) =>
          !booster.profiles.some((profile) => profile.gameId === game.id),
      ) ?? games[0];
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      gameId: firstGame?.id ?? "",
      name: firstGame?.name ?? "",
    });
    setEditorOpen(true);
  };
  const openEdit = (profile) => {
    setEditingId(profile.id);
    setForm({
      gameId: profile.gameId,
      name: profile.name,
      enabled: profile.enabled,
      powerScheme: profile.powerScheme,
      closeProcessNames: profile.closeProcessNames.join(", "),
      pauseMaintenance: profile.pauseMaintenance,
      muteNotifications: profile.muteNotifications,
      overlayEnabled: profile.overlayEnabled,
    });
    setEditorOpen(true);
  };
  const saveProfile = async () => {
    if (!form.gameId) return;
    const draft = {
      gameId: form.gameId,
      name: form.name,
      enabled: form.enabled,
      powerScheme: form.powerScheme,
      closeProcessNames: form.closeProcessNames
        .split(/[\n,]+/)
        .map((value) => value.trim())
        .filter(Boolean),
      pauseMaintenance: form.pauseMaintenance,
      muteNotifications: form.muteNotifications,
      overlayEnabled: form.overlayEnabled,
      restoreOnExit: true,
    };
    if (await booster.saveProfile(draft, editingId ?? void 0)) {
      setEditorOpen(false);
      setNotice(
        "Perfil salvo. O Game Booster reavalia os processos a cada poucos segundos.",
      );
    }
  };
  const saveSettings = async () => {
    const settings = booster.settings ?? {
      enabled,
      overlay: {
        enabled: false,
        position: "top-left",
        opacity: 0.8,
        showPing: true,
        showCpu: true,
        showRam: true,
        showGpu: true,
        showFps: false,
        fpsSource: "none",
        acknowledgedAntiCheatNotice: false,
      },
    };
    if (
      await booster.saveSettings({
        ...settings,
        enabled,
      })
    )
      setNotice("Configuração do Game Booster salva.");
  };
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const deleted = await booster.deleteProfile(deleteTarget.id);
    setDeleteTarget(null);
    if (deleted) setNotice("Perfil removido.");
  };
  if (booster.loading && !booster.settings)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "grid gap-3 lg:grid-cols-2",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-40",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-40",
        }),
      ],
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4",
    "data-testid": "game-booster-panel",
    children: [
      booster.error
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
                  booster.error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar erro",
                onClick: booster.clearError,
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
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
                    className: "h-4 w-4 text-primary",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Game Booster",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: enabled ? "success" : "neutral",
                    className: "ml-auto normal-case tracking-normal",
                    children: enabled ? "ativo" : "desligado",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-3 p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                    className:
                      "flex items-start gap-3 rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "checkbox",
                        checked: enabled,
                        onChange: (event) => setEnabled(event.target.checked),
                        className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                        "data-testid": "game-booster-enabled",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className:
                              "block text-[11px] font-medium text-text",
                            children: "Detectar jogos e aplicar perfis",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className:
                              "mt-0.5 block text-[9px] leading-relaxed text-muted",
                            children:
                              "A detecção compara processos aos caminhos da biblioteca. O plano de energia anterior é restaurado ao fechar o jogo ou o PostFormat. Nada é aplicado sem um perfil habilitado.",
                          }),
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "secondary",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {
                      className: "h-3.5 w-3.5",
                    }),
                    loading: booster.saving,
                    onClick: () => void saveSettings(),
                    children: "Salvar configuração",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[9px] leading-relaxed text-muted",
                    children:
                      "O overlay global é configurado em Personalizar. Um perfil só liga o overlay se a ciência sobre anti-cheat já tiver sido confirmada; caso contrário, a ação é ignorada.",
                  }),
                  notice
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "rounded-token-sm border border-success/30 bg-success/10 px-3 py-2 text-[10px] text-success",
                        children: notice,
                      })
                    : null,
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
                    className: "h-4 w-4 text-info",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Sessão ativa",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "ghost",
                    className: "ml-auto h-7 px-2 text-[9px]",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      RefreshCw,
                      { className: "h-3 w-3" },
                    ),
                    loading: booster.refreshingMetrics,
                    onClick: () =>
                      void booster
                        .refreshSession()
                        .then(booster.refreshMetrics),
                    children: "Atualizar",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "p-4",
                children: booster.session
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "space-y-2",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                          className: "text-[11px] font-medium text-text",
                          children: booster.session.gameName,
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                          className: "text-[9px] text-muted",
                          children: [
                            "Iniciada em ",
                            formatDateTime(booster.session.startedAt),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                          className: "flex flex-wrap gap-1",
                          children:
                            booster.session.appliedActions.length === 0
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  Badge,
                                  {
                                    tone: "neutral",
                                    className: "normal-case tracking-normal",
                                    children: "nenhuma ação aplicada",
                                  },
                                )
                              : booster.session.appliedActions.map((action) =>
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Badge,
                                    {
                                      tone: "success",
                                      className: "normal-case tracking-normal",
                                      children: action.startsWith("power:")
                                        ? "energia alterada"
                                        : action.startsWith("close:")
                                          ? "processo aprovado fechado"
                                          : action === "overlay:on"
                                            ? "overlay ligado"
                                            : action,
                                    },
                                    action,
                                  ),
                                ),
                        }),
                        booster.metrics
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className:
                                  "mt-2 grid grid-cols-2 gap-1 text-[9px] text-muted",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      children: [
                                        "CPU: ",
                                        booster.metrics.cpuPercent ?? "—",
                                        "%",
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      children: [
                                        "RAM: ",
                                        booster.metrics.ramPercent ?? "—",
                                        "%",
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      children: [
                                        "GPU: ",
                                        booster.metrics.gpuPercent ?? "—",
                                        "%",
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      children: [
                                        "Ping:",
                                        " ",
                                        booster.metrics.pingMs === null
                                          ? "—"
                                          : `${formatNumber(booster.metrics.pingMs, 0)} ms`,
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      className: "col-span-2",
                                      children: [
                                        "FPS: ",
                                        booster.metrics.fps ?? "não exposto",
                                        " (",
                                        booster.metrics.fpsSource,
                                        ")",
                                      ],
                                    },
                                  ),
                                ],
                              },
                            )
                          : null,
                      ],
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-[10px] leading-relaxed text-muted",
                      children:
                        "Nenhum jogo com perfil está em execução. Abra um jogo da biblioteca que tenha um perfil habilitado; a sessão aparece aqui em alguns segundos.",
                    }),
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Perfis por jogo",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: booster.profiles.length,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "secondary",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
                  className: "h-3.5 w-3.5",
                }),
                onClick: openCreate,
                disabled: games.length === 0,
                "data-testid": "game-booster-new-profile",
                children: "Novo perfil",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "p-4",
            children:
              booster.profiles.length === 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
                      className: "h-5 w-5",
                    }),
                    title: "Nenhum perfil de jogo",
                    description:
                      "Crie um perfil para trocar o plano de energia, pausar a manutenção e, se você aprovar, fechar processos específicos ao abrir o jogo. O revert é obrigatório ao sair.",
                    action:
                      games.length > 0
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            size: "sm",
                            variant: "secondary",
                            onClick: openCreate,
                            children: "Criar primeiro perfil",
                          })
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[10px] text-muted",
                            children:
                              "Escaneie ou adicione um jogo na aba Biblioteca primeiro.",
                          }),
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "grid gap-2 md:grid-cols-2",
                    children: booster.profiles.map((profile) => {
                      const game = gamesById.get(profile.gameId);
                      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "div",
                        {
                          className:
                            "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "flex items-start gap-2",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "div",
                                    {
                                      className: "min-w-0 flex-1",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("p", {
                                          className:
                                            "truncate text-[11px] font-medium text-text",
                                          children:
                                            profile.name ||
                                            game?.name ||
                                            profile.gameId,
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("p", {
                                          className:
                                            "mt-0.5 truncate text-[9px] text-muted",
                                          children:
                                            game?.name ?? profile.gameId,
                                        }),
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Badge,
                                    {
                                      tone: profile.enabled
                                        ? "success"
                                        : "neutral",
                                      className: "normal-case tracking-normal",
                                      children: profile.enabled
                                        ? "ativo"
                                        : "desligado",
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className:
                                  "mt-2 flex flex-wrap gap-1 text-[8px] text-muted",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "span",
                                    {
                                      className:
                                        "rounded-full border border-border/60 px-2 py-0.5",
                                      children:
                                        GAME_POWER_SCHEME_LABELS[
                                          profile.powerScheme
                                        ],
                                    },
                                  ),
                                  profile.pauseMaintenance
                                    ? /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "rounded-full border border-border/60 px-2 py-0.5",
                                        children: "pausa manutenção",
                                      })
                                    : null,
                                  profile.closeProcessNames.length > 0
                                    ? /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("span", {
                                        className:
                                          "rounded-full border border-warning/30 bg-warning/10 px-2 py-0.5 text-warning",
                                        children: [
                                          profile.closeProcessNames.length,
                                          " processo(s) aprovado(s)",
                                        ],
                                      })
                                    : null,
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "mt-2 flex gap-1",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Button,
                                    {
                                      size: "sm",
                                      variant: "ghost",
                                      className: "h-7 px-2 text-[9px]",
                                      icon: /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Pencil, {
                                        className: "h-3 w-3",
                                      }),
                                      onClick: () => openEdit(profile),
                                      children: "Editar",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Button,
                                    {
                                      size: "sm",
                                      variant: "ghost",
                                      className:
                                        "h-7 px-2 text-[9px] text-danger",
                                      icon: /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Trash2, {
                                        className: "h-3 w-3",
                                      }),
                                      onClick: () => setDeleteTarget(profile),
                                      children: "Excluir",
                                    },
                                  ),
                                ],
                              },
                            ),
                          ],
                        },
                        profile.id,
                      );
                    }),
                  }),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
        open: editorOpen,
        onClose: () => setEditorOpen(false),
        title: editingId ? "Editar perfil de jogo" : "Novo perfil de jogo",
        description:
          "Perfis são dados locais. Nenhum processo é fechado sem estar nomeado aqui e confirmado por você.",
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
                loading: booster.saving,
                disabled: !form.gameId,
                onClick: () => void saveProfile(),
                "data-testid": "game-booster-save-profile",
                children: "Salvar perfil",
              }),
            ],
          },
        ),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-3",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
              className: "block",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className:
                    "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                  children: "Jogo",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
                  value: form.gameId,
                  disabled: editingId !== null,
                  onChange: (event) => {
                    const game = gamesById.get(event.target.value);
                    setForm({
                      ...form,
                      gameId: event.target.value,
                      name: form.name || game?.name || "",
                    });
                  },
                  className:
                    "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none disabled:opacity-60",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
                      value: "",
                      children: "Selecione um jogo da biblioteca",
                    }),
                    games.map((game) =>
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "option",
                        {
                          value: game.id,
                          children: game.name,
                        },
                        game.id,
                      ),
                    ),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
              className: "block",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className:
                    "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                  children: "Nome do perfil",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                  value: form.name,
                  maxLength: 60,
                  onChange: (event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    }),
                  placeholder: "Ex.: Competitivo",
                  className:
                    "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "grid gap-3 sm:grid-cols-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className:
                        "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                      children: "Plano de energia",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
                      value: form.powerScheme,
                      onChange: (event) =>
                        setForm({
                          ...form,
                          powerScheme: event.target.value,
                        }),
                      className:
                        "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                      children: Object.entries(GAME_POWER_SCHEME_LABELS).map(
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
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className:
                    "flex items-start gap-2 rounded-token-sm border border-border/60 px-3 py-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "checkbox",
                      checked: form.enabled,
                      onChange: (event) =>
                        setForm({
                          ...form,
                          enabled: event.target.checked,
                        }),
                      className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: "text-[10px] text-text",
                      children: "Perfil habilitado",
                    }),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
              className: "block",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className:
                    "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                  children:
                    "Processos que você aprova fechar (separados por vírgula)",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
                  value: form.closeProcessNames,
                  onChange: (event) =>
                    setForm({
                      ...form,
                      closeProcessNames: event.target.value,
                    }),
                  rows: 2,
                  placeholder: "Ex.: discord.exe, chrome.exe",
                  className:
                    "w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 py-2 font-mono text-[10px] text-text outline-none",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className:
                    "mt-1 block text-[9px] leading-relaxed text-warning",
                  children:
                    "Fechar processos pode perder trabalho não salvo. Processos do Windows e o próprio PostFormat são bloqueados pelo serviço.",
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "grid gap-2 sm:grid-cols-3",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className:
                    "flex items-start gap-2 rounded-token-sm border border-border/60 px-2.5 py-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "checkbox",
                      checked: form.pauseMaintenance,
                      onChange: (event) =>
                        setForm({
                          ...form,
                          pauseMaintenance: event.target.checked,
                        }),
                      className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: "text-[9px] leading-relaxed text-text",
                      children: "Pausar manutenção",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className:
                    "flex items-start gap-2 rounded-token-sm border border-border/60 px-2.5 py-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "checkbox",
                      checked: form.muteNotifications,
                      onChange: (event) =>
                        setForm({
                          ...form,
                          muteNotifications: event.target.checked,
                        }),
                      className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: "text-[9px] leading-relaxed text-text",
                      children: "Silenciar avisos",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className:
                    "flex items-start gap-2 rounded-token-sm border border-border/60 px-2.5 py-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "checkbox",
                      checked: form.overlayEnabled,
                      onChange: (event) =>
                        setForm({
                          ...form,
                          overlayEnabled: event.target.checked,
                        }),
                      className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: "text-[9px] leading-relaxed text-text",
                      children: "Ligar overlay (se já aceito)",
                    }),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              className:
                "flex items-start gap-2 rounded-token-sm border border-info/30 bg-info/10 px-3 py-2 text-[9px] leading-relaxed text-info",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
                  className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                }),
                "Ao sair do jogo, o plano de energia anterior e o estado do overlay são restaurados. Um encerramento forçado pode impedir o revert imediato; reabrir o PostFormat permite corrigir o plano.",
              ],
            }),
          ],
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: deleteTarget !== null,
        title: "Excluir este perfil?",
        description:
          "O perfil deixa de ser aplicado. Nenhum ajuste já aplicado é alterado neste momento.",
        confirmLabel: "Excluir perfil",
        danger: true,
        loading: booster.saving,
        onCancel: () => setDeleteTarget(null),
        onConfirm: () => void confirmDelete(),
        children: deleteTarget
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "text-[10px] text-text",
              children:
                deleteTarget.name ||
                gamesById.get(deleteTarget.gameId)?.name ||
                deleteTarget.gameId,
            })
          : null,
      }),
    ],
  });
}
