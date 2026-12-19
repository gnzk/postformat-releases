// src/renderer/src/pages/GamesPage.tsx
var emptyManual = {
  name: "",
  executableName: "",
};
function GamesPage({ onNavigate }) {
  const { data, scan, addManual, removeGame, detectSaves, clearError } =
    useGamesData();
  const [selected, setSelected] = (0, import_react.useState)([]);
  const [manual, setManual] = (0, import_react.useState)(emptyManual);
  const [manualOpen, setManualOpen] = (0, import_react.useState)(false);
  const [tab, setTab] = (0, import_react.useState)("library");
  const pendingManual = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    if (!data.loading) {
      const ids = new Set(data.games.map((game) => game.id));
      setSelected((current) => current.every((id) => ids.has(id))
        ? current : current.filter((id) => ids.has(id)));
    }
  }, [data.games, data.loading]);
  (0, import_react.useEffect)(() => {
    const pending = pendingManual.current;
    if (!pending || data.saving || data.loading) return;
    if (data.error) {
      pendingManual.current = null;
      return;
    }
    if (data.games.some((game) => game.launcher === "manual" &&
      game.name === pending.name && game.executableName === pending.executableName)) {
      pendingManual.current = null;
      setManual(emptyManual);
      setManualOpen(false);
    }
  }, [data.games, data.loading, data.saving, data.error]);
  const selectedSet = (0, import_react.useMemo)(
    () => new Set(selected),
    [selected],
  );
  const toggle = (gameId) => {
    setSelected((current) =>
      current.includes(gameId)
        ? current.filter((id) => id !== gameId)
        : [...current, gameId],
    );
  };
  const handleAddManual = async () => {
    if (!manual.name.trim() || !manual.executableName.trim()) return;
    pendingManual.current = {
      name: manual.name.trim(),
      executableName: manual.executableName.trim(),
    };
    await addManual({
      name: manual.name.trim(),
      executableName: manual.executableName.trim(),
      ...(manual.installPath ? { installPath: manual.installPath } : {}),
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-8",
    "data-testid": "games-page",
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
                children: "Biblioteca local",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Jogos e saves",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Organize jogos locais, encontre saves e configure perfis de desempenho. A leitura de Steam e Epic acontece neste computador.",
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
                  " leitura local",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "secondary",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                loading: data.scanning,
                onClick: () => void scan(),
                "data-testid": "games-scan",
                children: "Escanear launchers",
              }),
            ],
          }),
        ],
      }),
      data.error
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
                  data.error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar erro",
                onClick: clearError,
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      data.launchers.length > 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "flex flex-wrap gap-2",
            children: data.launchers.map((launcher) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                Badge,
                {
                  tone: launcher.detected ? "success" : "neutral",
                  className: "normal-case tracking-normal",
                  children: [
                    GAME_LAUNCHER_LABELS[launcher.launcher],
                    ":",
                    " ",
                    launcher.detected
                      ? `${launcher.gamesFound} jogos`
                      : "não detectado",
                  ],
                },
                launcher.launcher,
              ),
            ),
          })
        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "text-[10px] text-muted",
            children:
              "Escaneie para detectar Steam/Epic e preencher a biblioteca. Nenhum login é feito.",
          }),
      data.warnings.length > 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className:
              "rounded-token border border-warning/30 bg-warning/10 px-4 py-2 text-[10px] leading-relaxed text-warning",
            children: data.warnings.map((warning) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "p",
                { children: ["· ", warning] },
                warning,
              ),
            ),
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className:
          "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/55 p-1",
        "data-testid": "games-tabs",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: tab === "library" ? "primary" : "ghost",
            className: cn(
              "h-8 rounded-token-sm px-3 text-[10px]",
              tab !== "library" && "text-muted",
            ),
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, {
              className: "h-3.5 w-3.5",
            }),
            onClick: () => setTab("library"),
            "aria-pressed": tab === "library",
            "data-testid": "games-tab-library",
            children: "Biblioteca e saves",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: tab === "booster" ? "primary" : "ghost",
            className: cn(
              "h-8 rounded-token-sm px-3 text-[10px]",
              tab !== "booster" && "text-muted",
            ),
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
              className: "h-3.5 w-3.5",
            }),
            onClick: () => setTab("booster"),
            "aria-pressed": tab === "booster",
            "data-testid": "games-tab-booster",
            children: "Game Booster",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: tab === "automation" ? "primary" : "ghost",
            className: cn(
              "h-8 rounded-token-sm px-3 text-[10px]",
              tab !== "automation" && "text-muted",
            ),
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, {
              className: "h-3.5 w-3.5",
            }),
            onClick: () => setTab("automation"),
            "aria-pressed": tab === "automation",
            "data-testid": "games-tab-automation",
            children: "Automação",
          }),
        ],
      }),
      tab === "library"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "grid gap-4 lg:grid-cols-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "lg:col-span-8",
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
                        children: "Biblioteca",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                        className: "ml-auto font-mono text-[9px] text-muted",
                        children: [data.games.length, " jogo(s)"],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "ghost",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Plus,
                          { className: "h-3.5 w-3.5" },
                        ),
                        onClick: () => setManualOpen((value) => !value),
                        "aria-expanded": manualOpen,
                        children: "Adicionar jogo",
                      }),
                    ],
                  }),
                  manualOpen
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className:
                          "grid gap-2 border-b border-border/50 bg-elevated/15 p-3 sm:grid-cols-[1.2fr_1fr_auto]",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            value: manual.name,
                            onChange: (event) =>
                              setManual({
                                ...manual,
                                name: event.target.value,
                              }),
                            placeholder: "Nome do jogo",
                            "aria-label": "Nome do jogo",
                            maxLength: 200,
                            className:
                              "h-9 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            value: manual.executableName,
                            onChange: (event) =>
                              setManual({
                                ...manual,
                                executableName: event.target.value,
                              }),
                            placeholder: "executavel.exe",
                            "aria-label": "Executável",
                            maxLength: 120,
                            className:
                              "h-9 rounded-token-sm border border-border/70 bg-elevated/35 px-3 font-mono text-[10px] text-text outline-none",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "secondary",
                            size: "sm",
                            loading: data.saving,
                            disabled:
                              !manual.name.trim() ||
                              !manual.executableName.trim(),
                            onClick: () => void handleAddManual(),
                            children: "Adicionar",
                          }),
                        ],
                      })
                    : null,
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "p-3",
                    children: data.loading
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "space-y-2",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Skeleton,
                              { className: "h-16 w-full" },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Skeleton,
                              { className: "h-16 w-full" },
                            ),
                          ],
                        })
                      : data.games.length === 0
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            EmptyState,
                            {
                              icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Gamepad2,
                                { className: "h-5 w-5" },
                              ),
                              title: "Nenhum jogo na biblioteca",
                              description:
                                "Escaneie Steam/Epic ou adicione um jogo manual. Nada é enviado para a nuvem.",
                              action: /* @__PURE__ */ (0,
                              import_jsx_runtime.jsx)(Button, {
                                size: "sm",
                                variant: "secondary",
                                loading: data.scanning,
                                onClick: () => void scan(),
                                children: "Escanear agora",
                              }),
                            },
                          )
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                            className: "grid gap-2 md:grid-cols-2",
                            children: data.games.map((game) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                GameCard,
                                {
                                  game,
                                  selected: selectedSet.has(game.id),
                                  onToggle: () => toggle(game.id),
                                  ...(game.launcher === "manual"
                                    ? {
                                        onRemove: () =>
                                          void removeGame(game.id),
                                      }
                                    : {}),
                                },
                                game.id,
                              ),
                            ),
                          }),
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "lg:col-span-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {
                        className: "h-4 w-4 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Saves conhecidos",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-2 p-4",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[10px] leading-relaxed text-muted",
                        children:
                          "Selecione jogos na biblioteca e detecte as pastas de save do manifesto embutido. Elas podem ser incluídas no backup.",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                        variant: "primary",
                        size: "sm",
                        className: "w-full",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          HardDriveDownload,
                          { className: "h-3.5 w-3.5" },
                        ),
                        loading: data.detecting,
                        disabled: selected.length === 0,
                        onClick: () => void detectSaves(selected),
                        "data-testid": "saves-detect",
                        children: ["Detectar ", selected.length, " save(s)"],
                      }),
                      data.saves.length > 0
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                            className:
                              "max-h-[320px] space-y-2 overflow-y-auto",
                            children: data.saves.map((save) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "div",
                                {
                                  className:
                                    "rounded-token-sm border border-border/60 bg-elevated/25 px-2.5 py-2",
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "p",
                                      {
                                        className:
                                          "text-[10px] font-medium text-text",
                                        children: save.gameName,
                                      },
                                    ),
                                    save.locations.map((location) =>
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)(
                                        "p",
                                        {
                                          className:
                                            "mt-1 truncate font-mono text-[8px] text-muted",
                                          title: location.path,
                                          children: [
                                            location.exists ? "✓" : "—",
                                            " ",
                                            location.path,
                                            location.exists &&
                                            location.totalBytes !== null
                                              ? ` · ${formatBytes(location.totalBytes)}`
                                              : "",
                                          ],
                                        },
                                        location.path,
                                      ),
                                    ),
                                  ],
                                },
                                save.gameId,
                              ),
                            ),
                          })
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className:
                              "rounded-token-sm border border-dashed border-border/60 px-3 py-3 text-[9px] text-muted",
                            children:
                              "Nenhum save detectado ainda nesta sessão.",
                          }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "secondary",
                        size: "sm",
                        className: "w-full",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Sparkles,
                          { className: "h-3.5 w-3.5" },
                        ),
                        onClick: () => onNavigate("backup"),
                        children: "Ir para Backup",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[9px] leading-relaxed text-muted",
                        children:
                          "O manifesto cobre jogos populares nesta fase. Atualização remota do Ludusavi fica para uma próxima fase.",
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        : null,
      tab === "booster"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameBoosterPanel, {
            games: data.games,
          })
        : null,
      tab === "automation"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutomationPanel, {
            games: data.games,
          })
        : null,
    ],
  });
}
