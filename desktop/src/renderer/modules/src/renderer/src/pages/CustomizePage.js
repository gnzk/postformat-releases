// src/renderer/src/pages/CustomizePage.tsx
function ToggleRow$1({
  label,
  description,
  checked,
  disabled = false,
  testId,
  onChange,
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: cn(
      "flex items-center justify-between gap-4 py-2.5",
      disabled && "opacity-50",
    ),
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "min-w-0",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "text-[11px] font-medium text-text",
            children: label,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-0.5 text-[10px] leading-relaxed text-muted",
            children: description,
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
        type: "button",
        role: "switch",
        "aria-checked": checked,
        "aria-label": label,
        "data-testid": testId,
        disabled,
        onClick: () => onChange(!checked),
        className: cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:cursor-not-allowed",
          checked
            ? "border-primary/40 bg-primary/80"
            : "border-border/80 bg-elevated",
        ),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: cn(
            "absolute top-1 h-4 w-4 rounded-full bg-background shadow transition-transform",
            checked ? "translate-x-[24px]" : "translate-x-1",
          ),
        }),
      }),
    ],
  });
}
function SectionCard({ icon, title, badge, children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className:
          "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "text-primary",
            children: icon,
          }),
          title,
          badge
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: badge,
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "p-4",
        children,
      }),
    ],
  });
}
var overlayPositionLabels = {
  "top-left": "Superior esquerdo",
  "top-right": "Superior direito",
  "bottom-left": "Inferior esquerdo",
  "bottom-right": "Inferior direito",
};
function WidgetRow({ widget, onToggle, onRemove, onResize }) {
  const canNarrow = widget.width > 2;
  const canWiden = widget.x + widget.width < 12;
  const canShorten = widget.height > 2;
  const canGrow = widget.y + widget.height < 100;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: cn(
      "flex flex-wrap items-center gap-2 rounded-token-sm border border-border/60 bg-elevated/25 px-3 py-2",
      !widget.visible && "opacity-60",
    ),
    "data-testid": `widget-config-${widget.instanceId}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
        type: "button",
        "aria-label": widget.visible ? "Ocultar widget" : "Mostrar widget",
        "data-testid": `widget-toggle-${widget.instanceId}`,
        onClick: () => onToggle(!widget.visible),
        className:
          "grid h-7 w-7 shrink-0 place-items-center rounded-token-sm text-muted hover:bg-elevated hover:text-text",
        children: widget.visible
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
              className: "h-3.5 w-3.5",
              "aria-hidden": "true",
            })
          : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
              className: "h-3.5 w-3.5",
              "aria-hidden": "true",
            }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "min-w-0 flex-1",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "truncate text-[11px] font-medium text-text",
            children: WIDGET_LABELS[widget.type],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "truncate text-[9px] text-muted",
            children: [
              widget.width,
              "×",
              widget.height,
              " · ",
              widget.visible ? "visível" : "oculto",
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-center gap-1",
        "aria-label": "Tamanho do widget",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "ml-1 font-mono text-[8px] uppercase tracking-[0.12em] text-muted",
            title: "Largura em colunas",
            children: "L",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
            type: "button",
            title: "Diminuir largura",
            "aria-label": "Diminuir largura",
            disabled: !canNarrow,
            onClick: () => onResize(widget.width - 1, widget.height),
            className:
              "grid h-6 w-6 place-items-center rounded-token-sm border border-border/60 text-muted hover:text-text disabled:opacity-30",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
              className: "h-3 w-3",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "w-3 text-center font-mono text-[9px] text-text",
            children: widget.width,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
            type: "button",
            title: "Aumentar largura",
            "aria-label": "Aumentar largura",
            disabled: !canWiden,
            onClick: () => onResize(widget.width + 1, widget.height),
            className:
              "grid h-6 w-6 place-items-center rounded-token-sm border border-border/60 text-muted hover:text-text disabled:opacity-30",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
              className: "h-3 w-3",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "ml-1 font-mono text-[8px] uppercase tracking-[0.12em] text-muted",
            title: "Altura em linhas",
            children: "A",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
            type: "button",
            title: "Diminuir altura",
            "aria-label": "Diminuir altura",
            disabled: !canShorten,
            onClick: () => onResize(widget.width, widget.height - 1),
            className:
              "grid h-6 w-6 place-items-center rounded-token-sm border border-border/60 text-muted hover:text-text disabled:opacity-30",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
              className: "h-3 w-3",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "w-3 text-center font-mono text-[9px] text-text",
            children: widget.height,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
            type: "button",
            title: "Aumentar altura",
            "aria-label": "Aumentar altura",
            disabled: !canGrow,
            onClick: () => onResize(widget.width, widget.height + 1),
            className:
              "grid h-6 w-6 place-items-center rounded-token-sm border border-border/60 text-muted hover:text-text disabled:opacity-30",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
              className: "h-3 w-3",
            }),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
        type: "button",
        "aria-label": `Remover ${WIDGET_LABELS[widget.type]}`,
        "data-testid": `widget-remove-${widget.instanceId}`,
        onClick: onRemove,
        className:
          "grid h-7 w-7 place-items-center rounded-token-sm text-muted hover:bg-danger/15 hover:text-danger",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
          className: "h-3.5 w-3.5",
          "aria-hidden": "true",
        }),
      }),
    ],
  });
}
function MascotSection() {
  const mascot = useMascot();
  const customization = mascot.state?.customization;
  const unlocked = mascot.achievements.filter(
    (entry) => entry.progress !== null,
  );
  const xp = unlocked.reduce((sum, entry) => sum + entry.definition.xp, 0);
  const level = levelForXp(xp);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionCard, {
    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
      className: "h-4 w-4",
    }),
    title: "Faísca",
    badge: `nível ${level}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-center gap-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faisca, {
            state: "happy",
            color: customization?.color ?? "#8B5CF6",
            accessories: customization?.equippedAccessories ?? [],
            size: 66,
            animated: true,
            label: customization?.name ?? "Faísca",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0 flex-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[11px] font-semibold text-text",
                children: customization?.name ?? "Faísca",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-0.5 text-[9px] leading-relaxed text-muted",
                children: [
                  unlocked.length,
                  " conquista(s) · ",
                  xp,
                  " XP ·",
                  " ",
                  customization?.visible ? "visível" : "oculta",
                ],
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-2 text-[9px] leading-relaxed text-muted",
        children:
          "Nome, cor, acessórios, posição e dicas são cosméticos. Nada aqui altera o Windows.",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        variant: "secondary",
        className: "mt-3 w-full",
        onClick: () => mascot.openPanel("mascot"),
        "data-testid": "mascot-customize-open",
        children: "Personalizar Faísca",
      }),
    ],
  });
}
function AchievementsSection() {
  const mascot = useMascot();
  const unlocked = mascot.achievements.filter(
    (entry) => entry.progress !== null,
  );
  const newest = [...unlocked]
    .sort((a, b) =>
      (b.progress?.unlockedAt ?? "").localeCompare(
        a.progress?.unlockedAt ?? "",
      ),
    )
    .slice(0, 4);
  const xp = unlocked.reduce((sum, entry) => sum + entry.definition.xp, 0);
  const level = levelForXp(xp);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionCard, {
    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
      className: "h-4 w-4",
    }),
    title: "Conquistas",
    badge: `${unlocked.length}/${mascot.achievements.length}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "text-[10px] leading-relaxed text-muted",
            children: [
              "Nível ",
              level,
              " · ",
              xp,
              " XP. Conquistas só dão cosméticos, XP e reações.",
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "ghost",
            className: "ml-auto",
            onClick: () => mascot.openPanel("achievements"),
            "data-testid": "achievements-open",
            children: "Ver todas",
          }),
        ],
      }),
      newest.length === 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className:
              "mt-3 rounded-token-sm border border-dashed border-border/60 px-3 py-3 text-[10px] text-muted",
            children:
              "Ainda não há conquistas. Use o PostFormat de verdade — abrir Saúde, fazer backup ou criar uma regra já conta.",
          })
        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "mt-3 grid gap-2 sm:grid-cols-2",
            children: newest.map((entry) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "div",
                {
                  className:
                    "flex items-center gap-2 rounded-token-sm border border-border/60 bg-elevated/20 px-3 py-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className:
                        "grid h-8 w-8 shrink-0 place-items-center rounded-token-sm bg-primary/10 text-primary",
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        AchievementIcon,
                        {
                          icon: entry.definition.icon,
                          className: "h-3.5 w-3.5",
                        },
                      ),
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "min-w-0",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                          className:
                            "truncate text-[10px] font-medium text-text",
                          children: entry.definition.name["pt-BR"],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                          className: "text-[8px] text-muted",
                          children: ["+", entry.definition.xp, " XP"],
                        }),
                      ],
                    }),
                  ],
                },
                entry.definition.id,
              ),
            ),
          }),
    ],
  });
}
function CustomizePage() {
  const { recordAchievement } = useMascot();
  const presetId = useUiStore((state) => state.presetId);
  const cornerRadius = useUiStore((state) => state.cornerRadius);
  const neonIntensity = useUiStore((state) => state.neonIntensity);
  const dashboard = useUiStore((state) => state.dashboard);
  const setPreset = useUiStore((state) => state.setPreset);
  const setMode = useUiStore((state) => state.setMode);
  const setCornerRadius = useUiStore((state) => state.setCornerRadius);
  const setNeonIntensity = useUiStore((state) => state.setNeonIntensity);
  const setDashboardPreset = useUiStore((state) => state.setDashboardPreset);
  const addDashboardWidget = useUiStore((state) => state.addDashboardWidget);
  const removeDashboardWidget = useUiStore(
    (state) => state.removeDashboardWidget,
  );
  const resizeDashboardWidget = useUiStore(
    (state) => state.resizeDashboardWidget,
  );
  const setDashboardWidgetVisibility = useUiStore(
    (state) => state.setDashboardWidgetVisibility,
  );
  const setDashboardEditable = useUiStore(
    (state) => state.setDashboardEditable,
  );
  const resetDashboard = useUiStore((state) => state.resetDashboard);
  const animatedBackground = useUiStore((state) => state.animatedBackground);
  const setAnimatedBackground = useUiStore(
    (state) => state.setAnimatedBackground,
  );
  const { preset, mode, reducedMotion } = useTheme();
  const [tray, setTray] = (0, import_react.useState)(null);
  const [overlay, setOverlay] = (0, import_react.useState)(null);
  const [saving, setSaving] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    let active = true;
    (async () => {
      try {
        const bridge = getBridge();
        const [traySettings, overlaySettings] = await Promise.all([
          bridge.tray.getSettings(),
          bridge.overlay.getSettings(),
        ]);
        if (!active) return;
        setTray(unwrap(traySettings));
        setOverlay(unwrap(overlaySettings));
      } catch (cause) {
        if (active) setNotice(friendlyBridgeError(cause));
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  const availableTypes = (0, import_react.useMemo)(
    () => availableWidgetTypes(dashboard.layout),
    [dashboard.layout],
  );
  const saveTray = async (patch) => {
    if (!tray) return;
    const next = {
      ...tray,
      ...patch,
    };
    setTray(next);
    setSaving("tray");
    setNotice(null);
    try {
      const saved = unwrap(await getBridge().tray.updateSettings(next));
      setTray(saved);
      setNotice("Preferências da bandeja salvas.");
    } catch (cause) {
      setNotice(friendlyBridgeError(cause));
    } finally {
      setSaving(null);
    }
  };
  const saveOverlay = async (patch) => {
    if (!overlay) return;
    const next = {
      ...overlay,
      ...patch,
    };
    setOverlay(next);
    setSaving("overlay");
    setNotice(null);
    try {
      const saved = unwrap(await getBridge().overlay.updateSettings(next));
      setOverlay(saved);
      setNotice(
        "enabled" in patch
          ? saved.enabled
            ? "Mini-overlay ativado."
            : "Mini-overlay desativado."
          : "Preferências do overlay salvas.",
      );
    } catch (cause) {
      setNotice(friendlyBridgeError(cause));
    } finally {
      setSaving(null);
    }
  };
  const handleToggleOverlay = async (enabled) => {
    if (!overlay) return;
    if (enabled && !overlay.acknowledgedAntiCheatNotice) {
      setNotice(
        "Confirme o aviso de segurança antes de ativar o mini-overlay.",
      );
      return;
    }
    await saveOverlay({ enabled });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-5 pb-8",
    "data-testid": "customize-page",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className:
          "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[10px] uppercase tracking-[0.24em] text-secondary",
                children: "Aparência e comportamento",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Personalizar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Temas, dashboard, bandeja, mini-overlay, Faísca e conquistas. Tudo é preferência local; nada altera o Windows.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "success",
            className: "w-fit normal-case tracking-normal",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                className: "h-3 w-3",
              }),
              " salvo localmente",
            ],
          }),
        ],
      }),
      notice
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className:
              "rounded-token border border-primary/25 bg-primary/10 px-4 py-2.5 text-[11px] text-primary",
            children: notice,
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "lg:col-span-8",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              SectionCard,
              {
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
                  className: "h-4 w-4",
                }),
                title: "Tema",
                badge: preset.name,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "grid gap-2 sm:grid-cols-2 xl:grid-cols-3",
                    children: THEME_PRESET_LIST.map((option) => {
                      const selected = option.id === presetId;
                      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "button",
                        {
                          type: "button",
                          "data-testid": `theme-preset-${option.id}`,
                          "aria-pressed": selected,
                          onClick: () => {
                            if (option.id !== presetId)
                              recordAchievement("theme-changed");
                            setPreset(option.id);
                          },
                          className: cn(
                            "group rounded-token border p-3 text-left transition-all duration-200",
                            selected
                              ? "border-primary/60 bg-primary/10 shadow-token-glow"
                              : "border-border/60 bg-elevated/25 hover:border-primary/30",
                          ),
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "flex items-center justify-between",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "div",
                                    {
                                      className: "flex gap-1",
                                      children: [
                                        option.tokens.primary,
                                        option.tokens.secondary,
                                        option.tokens.accent,
                                      ].map((color) =>
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(
                                          "span",
                                          {
                                            className:
                                              "h-4 w-4 rounded-full border border-white/10",
                                            style: { backgroundColor: color },
                                          },
                                          color,
                                        ),
                                      ),
                                    },
                                  ),
                                  selected
                                    ? /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "grid h-5 w-5 place-items-center rounded-full bg-primary text-background",
                                        children: /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(Check, {
                                          className: "h-3 w-3",
                                          "aria-hidden": "true",
                                        }),
                                      })
                                    : null,
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className:
                                "mt-3 text-[11px] font-medium text-text",
                              children: option.name,
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                              className:
                                "mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted",
                              children: [
                                option.exclusive ? "exclusivo · " : "",
                                option.mode === "dark" ? "escuro" : "claro",
                              ],
                            }),
                          ],
                        },
                        option.id,
                      );
                    }),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "mt-4 grid gap-4 border-t border-border/50 pt-4 sm:grid-cols-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[11px] font-medium text-text",
                            children: "Modo",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                            className: "mt-2 grid grid-cols-2 gap-1.5",
                            children: ["dark", "light"].map((option) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "button",
                                {
                                  type: "button",
                                  onClick: () => setMode(option),
                                  className: cn(
                                    "rounded-token-sm border px-3 py-2 text-[11px] transition-colors",
                                    mode === option
                                      ? "border-primary/40 bg-primary/10 text-text"
                                      : "border-border/60 bg-elevated/25 text-muted hover:text-text",
                                  ),
                                  children:
                                    option === "dark" ? "Escuro" : "Claro",
                                },
                                option,
                              ),
                            ),
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className:
                                "flex items-center justify-between text-[11px] font-medium text-text",
                              children: [
                                "Cantos arredondados",
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    className:
                                      "font-mono text-[10px] text-muted",
                                    children: [cornerRadius, "px"],
                                  },
                                ),
                              ],
                            },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "range",
                            min: 0,
                            max: 32,
                            step: 1,
                            value: cornerRadius,
                            "data-testid": "radius-slider",
                            onChange: (event) =>
                              setCornerRadius(Number(event.target.value)),
                            className:
                              "mt-3 w-full accent-[rgb(var(--pf-primary-rgb))]",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className:
                                "flex items-center justify-between text-[11px] font-medium text-text",
                              children: [
                                "Intensidade neon",
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    className:
                                      "font-mono text-[10px] text-muted",
                                    children: [
                                      Math.round(neonIntensity * 100),
                                      "%",
                                    ],
                                  },
                                ),
                              ],
                            },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "range",
                            min: 0,
                            max: 100,
                            step: 1,
                            value: Math.round(neonIntensity * 100),
                            "data-testid": "neon-slider",
                            onChange: (event) =>
                              setNeonIntensity(
                                Number(event.target.value) / 100,
                              ),
                            className:
                              "mt-3 w-full accent-[rgb(var(--pf-primary-rgb))]",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow$1, {
                        label: "Fundo animado",
                        description: reducedMotion
                          ? "Desativado enquanto o movimento reduzido estiver ativo."
                          : "Orbes e gradiente em movimento suave.",
                        checked: animatedBackground,
                        onChange: setAnimatedBackground,
                      }),
                    ],
                  }),
                ],
              },
            ),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-4 lg:col-span-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MascotSection, {}),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionCard, {
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, {
                  className: "h-4 w-4",
                }),
                title: "Bandeja do sistema",
                badge: tray?.enabled ? "ativa" : "inativa",
                children: tray
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "divide-y divide-border/50",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ToggleRow$1,
                          {
                            label: "Ícone na bandeja",
                            description:
                              "Permite reabrir o app e sair pelo menu da bandeja.",
                            checked: tray.enabled,
                            testId: "tray-toggle-enabled",
                            onChange: (value) =>
                              void saveTray({ enabled: value }),
                          },
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ToggleRow$1,
                          {
                            label: "Minimizar para a bandeja",
                            description:
                              "Minimizar esconde a janela em vez de ir para a barra de tarefas.",
                            checked: tray.minimizeToTray,
                            disabled: !tray.enabled,
                            testId: "tray-toggle-minimize",
                            onChange: (value) =>
                              void saveTray({ minimizeToTray: value }),
                          },
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ToggleRow$1,
                          {
                            label: "Fechar para a bandeja",
                            description:
                              "Fechar a janela mantém o app rodando na bandeja.",
                            checked: tray.closeToTray,
                            disabled: !tray.enabled,
                            testId: "tray-toggle-close",
                            onChange: (value) =>
                              void saveTray({ closeToTray: value }),
                          },
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ToggleRow$1,
                          {
                            label: "Iniciar minimizado",
                            description:
                              "Abre direto na bandeja, sem mostrar a janela.",
                            checked: tray.startMinimized,
                            disabled: !tray.enabled,
                            testId: "tray-toggle-start",
                            onChange: (value) =>
                              void saveTray({ startMinimized: value }),
                          },
                        ),
                        saving === "tray"
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className: "pt-2 text-[9px] text-muted",
                              children: "Salvando…",
                            })
                          : null,
                      ],
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-[11px] text-muted",
                      children: "Lendo preferências da bandeja…",
                    }),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionCard, {
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, {
                  className: "h-4 w-4",
                }),
                title: "Mini-overlay",
                badge: overlay?.enabled ? "ativo" : "inativo",
                children: overlay
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "space-y-3",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                          className:
                            "rounded-token-sm border border-warning/30 bg-warning/10 px-3 py-2 text-[10px] leading-relaxed text-warning",
                          children:
                            "O overlay é uma janela do próprio PostFormat: não injeta código em jogos, não lê memória de outros processos e não usa ganchos. Alguns anti-cheats podem não gostar de qualquer sobreposição; use por sua conta e risco.",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                          className:
                            "flex items-start gap-2 text-[10px] leading-relaxed text-muted",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "input",
                              {
                                type: "checkbox",
                                checked: overlay.acknowledgedAntiCheatNotice,
                                onChange: (event) =>
                                  void saveOverlay({
                                    acknowledgedAntiCheatNotice:
                                      event.target.checked,
                                  }),
                                className:
                                  "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                              },
                            ),
                            "Entendi o aviso de segurança e quero poder ativar o overlay.",
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ToggleRow$1,
                          {
                            label: "Ativar mini-overlay",
                            description:
                              "Janela sempre no topo com CPU, RAM e ping.",
                            checked: overlay.enabled,
                            disabled: saving === "overlay",
                            testId: "overlay-toggle-enabled",
                            onChange: (value) =>
                              void handleToggleOverlay(value),
                          },
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className: "text-[11px] font-medium text-text",
                              children: "Posição inicial",
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                              className: "mt-1.5 grid grid-cols-2 gap-1.5",
                              children: [
                                "top-left",
                                "top-right",
                                "bottom-left",
                                "bottom-right",
                              ].map((position) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "button",
                                  {
                                    type: "button",
                                    "data-testid": `overlay-position-${position}`,
                                    onClick: () =>
                                      void saveOverlay({ position }),
                                    className: cn(
                                      "rounded-token-sm border px-2 py-1.5 text-[10px] transition-colors",
                                      overlay.position === position
                                        ? "border-primary/40 bg-primary/10 text-text"
                                        : "border-border/60 bg-elevated/25 text-muted hover:text-text",
                                    ),
                                    children: overlayPositionLabels[position],
                                  },
                                  position,
                                ),
                              ),
                            }),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "label",
                              {
                                className:
                                  "flex items-center justify-between text-[11px] font-medium text-text",
                                children: [
                                  "Opacidade",
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "span",
                                    {
                                      className:
                                        "font-mono text-[10px] text-muted",
                                      children: [
                                        Math.round(overlay.opacity * 100),
                                        "%",
                                      ],
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "input",
                              {
                                type: "range",
                                min: 20,
                                max: 100,
                                step: 5,
                                value: Math.round(overlay.opacity * 100),
                                "data-testid": "overlay-opacity",
                                onChange: (event) =>
                                  void saveOverlay({
                                    opacity: Number(event.target.value) / 100,
                                  }),
                                className:
                                  "mt-2 w-full accent-[rgb(var(--pf-primary-rgb))]",
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "divide-y divide-border/50",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              ToggleRow$1,
                              {
                                label: "Ping",
                                description: "Último teste de latência salvo.",
                                checked: overlay.showPing,
                                onChange: (value) =>
                                  void saveOverlay({ showPing: value }),
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              ToggleRow$1,
                              {
                                label: "CPU",
                                description:
                                  "Leitura via CIM, somente leitura.",
                                checked: overlay.showCpu,
                                onChange: (value) =>
                                  void saveOverlay({ showCpu: value }),
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              ToggleRow$1,
                              {
                                label: "RAM",
                                description: "Percentual de memória em uso.",
                                checked: overlay.showRam,
                                onChange: (value) =>
                                  void saveOverlay({ showRam: value }),
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              ToggleRow$1,
                              {
                                label: "GPU (indisponível nesta fase)",
                                description:
                                  "A leitura confiável de GPU será adicionada depois; nada é inventado.",
                                checked: overlay.showGpu,
                                onChange: (value) =>
                                  void saveOverlay({ showGpu: value }),
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              ToggleRow$1,
                              {
                                label: "FPS (indisponível nesta fase)",
                                description:
                                  "Não há gancho nem captura de quadro; o valor aparecerá como —.",
                                checked: overlay.showFps,
                                onChange: (value) =>
                                  void saveOverlay({ showFps: value }),
                              },
                            ),
                          ],
                        }),
                      ],
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-[11px] text-muted",
                      children: "Lendo preferências do overlay…",
                    }),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "lg:col-span-12",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              SectionCard,
              {
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
                  className: "h-4 w-4",
                }),
                title: "Dashboard",
                badge:
                  dashboard.presetId === "custom"
                    ? "personalizado"
                    : dashboard.presetId,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "grid gap-2 sm:grid-cols-2 xl:grid-cols-4",
                    children: [
                      "gamer",
                      "minimalist",
                      "technical",
                      "simple",
                    ].map((presetOption) => {
                      const definition = DASHBOARD_PRESETS[presetOption];
                      const selected = dashboard.presetId === presetOption;
                      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "button",
                        {
                          type: "button",
                          "data-testid": `dashboard-preset-${presetOption}`,
                          "aria-pressed": selected,
                          onClick: () => setDashboardPreset(presetOption),
                          className: cn(
                            "rounded-token border p-3 text-left transition-all",
                            selected
                              ? "border-primary/60 bg-primary/10 shadow-token-glow"
                              : "border-border/60 bg-elevated/25 hover:border-primary/30",
                          ),
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className: "text-[11px] font-semibold text-text",
                              children: definition.label,
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className:
                                "mt-0.5 text-[10px] leading-relaxed text-muted",
                              children: definition.description,
                            }),
                          ],
                        },
                        presetOption,
                      );
                    }),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "mt-3 flex flex-wrap items-center gap-2 border-t border-border/50 pt-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow$1, {
                        label: "Modo de edição",
                        description:
                          "Mostra alças de arrastar e botões de remover no dashboard.",
                        checked: dashboard.editable,
                        onChange: setDashboardEditable,
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "ghost",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          RotateCcw,
                          { className: "h-3.5 w-3.5" },
                        ),
                        onClick: () => {
                          resetDashboard();
                          setNotice(
                            "Dashboard restaurado para o preset Gamer.",
                          );
                        },
                        children: "Restaurar dashboard",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "mt-2 grid gap-2 border-t border-border/50 pt-3 md:grid-cols-2",
                    children: dashboard.layout.map((widget) =>
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        WidgetRow,
                        {
                          widget,
                          onToggle: (visible) =>
                            setDashboardWidgetVisibility(
                              widget.instanceId,
                              visible,
                            ),
                          onRemove: () =>
                            removeDashboardWidget(widget.instanceId),
                          onResize: (width, height) =>
                            resizeDashboardWidget(
                              widget.instanceId,
                              width,
                              height,
                            ),
                        },
                        widget.instanceId,
                      ),
                    ),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-4 border-t border-border/50 pt-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[11px] font-medium text-text",
                        children: "Adicionar widget",
                      }),
                      availableTypes.length > 0
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                            className: "mt-2 flex flex-wrap gap-1.5",
                            children: availableTypes.map((type) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "button",
                                {
                                  type: "button",
                                  "data-testid": `widget-add-${type}`,
                                  onClick: () => addDashboardWidget(type),
                                  title: WIDGET_DESCRIPTIONS[type],
                                  className:
                                    "rounded-full border border-border/70 bg-elevated/30 px-3 py-1.5 text-[10px] text-muted transition-colors hover:border-primary/40 hover:text-text",
                                  children: ["+ ", WIDGET_LABELS[type]],
                                },
                                type,
                              ),
                            ),
                          })
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "mt-1 text-[10px] text-muted",
                            children:
                              "Todos os tipos de widget já estão no dashboard. Remova um para adicioná-lo de novo.",
                          }),
                    ],
                  }),
                ],
              },
            ),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "lg:col-span-12",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              AchievementsSection,
              {},
            ),
          }),
        ],
      }),
    ],
  });
}
