// src/renderer/src/components/mascot/MascotPanel.tsx
var TABS = [
  {
    id: "mascot",
    label: "Faísca",
  },
  {
    id: "achievements",
    label: "Conquistas",
  },
  {
    id: "tips",
    label: "Dicas",
  },
];
function xpFor(achievements) {
  return achievements.reduce(
    (sum, entry) => sum + (entry.progress ? entry.definition.xp : 0),
    0,
  );
}
function achievementStatusLabel(entry) {
  if (!entry.progress) return "Bloqueada";
  return entry.progress.seen ? "Desbloqueada" : "Nova";
}
function AchievementCard({ entry, onSeen }) {
  const unlocked = entry.progress !== null;
  const secretLocked = entry.definition.secret && !unlocked;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: cn(
      "flex items-start gap-3 rounded-token border p-3 transition-colors",
      unlocked
        ? "border-primary/30 bg-primary/5"
        : "border-border/60 bg-elevated/15 opacity-75",
    ),
    "data-testid": `achievement-${entry.definition.id}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: cn(
          "grid h-10 w-10 shrink-0 place-items-center rounded-token-sm border",
          unlocked
            ? "border-primary/40 bg-primary/15 text-primary"
            : "border-border/60 bg-elevated/40 text-muted",
        ),
        children: unlocked
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementIcon, {
              icon: entry.definition.icon,
              className: "h-4 w-4",
            })
          : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {
              className: "h-4 w-4",
              "aria-hidden": "true",
            }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "min-w-0 flex-1",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap items-center gap-1.5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[11px] font-semibold text-text",
                children: secretLocked
                  ? "Conquista secreta"
                  : entry.definition.name["pt-BR"],
              }),
              entry.progress && !entry.progress.seen
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: "warning",
                    className: "normal-case tracking-normal",
                    children: "nova",
                  })
                : null,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-0.5 text-[9px] leading-relaxed text-muted",
            children: secretLocked
              ? "Continue usando o PostFormat para descobrir."
              : entry.definition.description["pt-BR"],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "mt-1 flex flex-wrap items-center gap-2 text-[8px] text-muted",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "font-mono",
                children: ["+", entry.definition.xp, " XP"],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                children: achievementStatusLabel(entry),
              }),
              entry.progress
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    children: formatDateTime(entry.progress.unlockedAt),
                  })
                : null,
              entry.definition.cosmeticAccessoryId
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "text-primary",
                    children: "desbloqueia um cosmético da Faísca",
                  })
                : null,
            ],
          }),
        ],
      }),
      entry.progress && !entry.progress.seen
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
            size: "sm",
            variant: "ghost",
            className: "h-7 shrink-0 px-2 text-[9px]",
            onClick: onSeen,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
                className: "h-3 w-3",
              }),
              " Visto",
            ],
          })
        : null,
    ],
  });
}
function MascotPanel() {
  const mascot = useMascot();
  const [draft, setDraft] = (0, import_react.useState)(null);
  const [localError, setLocalError] = (0, import_react.useState)(null);
  const [saving, setSaving] = (0, import_react.useState)(false);
  const wasOpen = (0, import_react.useRef)(false);
  (0, import_react.useEffect)(() => {
    if (mascot.panelOpen && !wasOpen.current) {
      setDraft(mascot.state?.customization ?? null);
      setLocalError(null);
    }
    wasOpen.current = mascot.panelOpen;
  }, [mascot.panelOpen, mascot.state]);
  (0, import_react.useEffect)(() => {
    if (mascot.panelOpen && draft === null && mascot.state)
      setDraft(mascot.state.customization);
  }, [draft, mascot.panelOpen, mascot.state]);
  const achievementsById = (0, import_react.useMemo)(
    () =>
      new Map(mascot.achievements.map((entry) => [entry.definition.id, entry])),
    [mascot.achievements],
  );
  const unlocked = mascot.achievements.filter(
    (entry) => entry.progress !== null,
  );
  const unseen = unlocked.filter((entry) => !entry.progress?.seen);
  const xp = xpFor(mascot.achievements);
  const level = levelForXp(xp);
  const currentLevelXp = 100 * (level - 1) ** 2;
  const nextLevelXp = 100 * level ** 2;
  const levelProgress =
    nextLevelXp > currentLevelXp
      ? Math.min(
          100,
          ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100,
        )
      : 100;
  const toggleAccessory = (accessoryId) => {
    if (!draft) return;
    if (!(mascot.state?.unlockedAccessoryIds.includes(accessoryId) ?? false))
      return;
    if (draft.equippedAccessories.includes(accessoryId)) {
      setDraft({
        ...draft,
        equippedAccessories: draft.equippedAccessories.filter(
          (id) => id !== accessoryId,
        ),
      });
      return;
    }
    if (draft.equippedAccessories.length >= 3) {
      setLocalError("A Faísca usa no máximo três acessórios ao mesmo tempo.");
      return;
    }
    setLocalError(null);
    setDraft({
      ...draft,
      equippedAccessories: [...draft.equippedAccessories, accessoryId],
    });
  };
  const save = async () => {
    if (!draft) return;
    setSaving(true);
    setLocalError(null);
    if (await mascot.updateCustomization(draft)) setLocalError(null);
    else setLocalError(mascot.error);
    setSaving(false);
  };
  const markAllSeen = async () => {
    for (const entry of unseen)
      await mascot.markAchievementSeen(entry.definition.id);
  };
  const footer =
    mascot.panelTab === "mascot"
      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          import_jsx_runtime.Fragment,
          {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: mascot.closePanel,
                children: "Fechar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "primary",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {
                  className: "h-3.5 w-3.5",
                }),
                loading: saving,
                disabled: !draft?.name.trim(),
                onClick: () => void save(),
                "data-testid": "mascot-save-customization",
                children: "Salvar Faísca",
              }),
            ],
          },
        )
      : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
          variant: "ghost",
          size: "sm",
          onClick: mascot.closePanel,
          children: "Fechar",
        });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
    open: mascot.panelOpen,
    onClose: mascot.closePanel,
    title: "Faísca e conquistas",
    description:
      "Tudo aqui é cosmético e local. Nenhuma conquista altera o Windows.",
    size: "lg",
    testId: "mascot-panel",
    footer,
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-4",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className:
            "flex flex-wrap items-center gap-3 rounded-token border border-border/60 bg-elevated/15 p-3",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faisca, {
              state: unseen.length > 0 ? "celebrating" : "happy",
              color:
                draft?.color ?? mascot.state?.customization.color ?? "#8B5CF6",
              accessories:
                draft?.equippedAccessories ??
                mascot.state?.customization.equippedAccessories ??
                [],
              size: 74,
              animated: true,
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "min-w-0 flex-1",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "font-display text-lg font-semibold text-text",
                  children: mascot.state?.customization.name ?? "Faísca",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "text-[10px] text-muted",
                  children: [
                    "Nível ",
                    level,
                    " · ",
                    xp,
                    " XP · ",
                    unlocked.length,
                    " de ",
                    mascot.achievements.length,
                    " conquistas",
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className:
                    "mt-2 h-1.5 overflow-hidden rounded-full bg-elevated",
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-500",
                    style: { width: `${levelProgress}%` },
                  }),
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "mt-1 font-mono text-[8px] text-muted",
                  children: [
                    "próximo nível em ",
                    Math.max(0, nextLevelXp - xp),
                    " XP",
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex flex-wrap gap-1",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                  tone: "primary",
                  className: "normal-case tracking-normal",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
                      className: "h-3 w-3",
                    }),
                    " ",
                    unlocked.length,
                    " desbloqueadas",
                  ],
                }),
                unseen.length > 0
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                      tone: "warning",
                      className: "normal-case tracking-normal",
                      children: [unseen.length, " nova(s)"],
                    })
                  : null,
              ],
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className:
            "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/55 p-1",
          "data-testid": "mascot-panel-tabs",
          children: TABS.map((tab) =>
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              Button,
              {
                size: "sm",
                variant: mascot.panelTab === tab.id ? "primary" : "ghost",
                className: "h-8 rounded-token-sm px-3 text-[10px]",
                onClick: () => mascot.openPanel(tab.id),
                "data-testid": `mascot-tab-${tab.id}`,
                children: tab.label,
              },
              tab.id,
            ),
          ),
        }),
        mascot.error || localError
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className:
                "flex items-start justify-between gap-2 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                  className: "flex items-start gap-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                      className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                    }),
                    localError ?? mascot.error,
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                  type: "button",
                  "aria-label": "Fechar erro do mascote",
                  onClick: () => {
                    setLocalError(null);
                    mascot.clearError();
                  },
                  children: "×",
                }),
              ],
            })
          : null,
        mascot.panelTab === "mascot"
          ? !draft
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[11px] text-muted",
                children: "Carregando a Faísca…",
              })
            : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "grid gap-4 lg:grid-cols-12",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "lg:col-span-7",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "grid gap-3 sm:grid-cols-2",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className: "block",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                    children: "Nome",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "input",
                                  {
                                    value: draft.name,
                                    maxLength: 24,
                                    onChange: (event) =>
                                      setDraft({
                                        ...draft,
                                        name: event.target.value,
                                      }),
                                    className:
                                      "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                                    "data-testid": "mascot-name-input",
                                  },
                                ),
                              ],
                            },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className: "block",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                    children: "Cor",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className:
                                      "flex h-9 items-center gap-2 rounded-token-sm border border-border/70 bg-elevated/35 px-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("input", {
                                        type: "color",
                                        value: draft.color,
                                        onChange: (event) =>
                                          setDraft({
                                            ...draft,
                                            color: event.target.value,
                                          }),
                                        className:
                                          "h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0",
                                        "aria-label": "Cor da Faísca",
                                        "data-testid": "mascot-color-input",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "font-mono text-[9px] text-muted",
                                        children: draft.color,
                                      }),
                                    ],
                                  },
                                ),
                              ],
                            },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className: "block",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                    children: "Personalidade",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "select",
                                  {
                                    value: draft.tone,
                                    onChange: (event) =>
                                      setDraft({
                                        ...draft,
                                        tone: event.target.value,
                                      }),
                                    className:
                                      "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                                    children: Object.entries(
                                      MASCOT_TONE_LABELS,
                                    ).map(([value, label]) =>
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(
                                        "option",
                                        {
                                          value,
                                          children: label,
                                        },
                                        value,
                                      ),
                                    ),
                                  },
                                ),
                              ],
                            },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className: "block",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                    children: "Posição",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "select",
                                  {
                                    value: draft.position,
                                    onChange: (event) =>
                                      setDraft({
                                        ...draft,
                                        position: event.target.value,
                                      }),
                                    className:
                                      "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                                    children: Object.entries(
                                      MASCOT_POSITION_LABELS,
                                    ).map(([value, label]) =>
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(
                                        "option",
                                        {
                                          value,
                                          children: label,
                                        },
                                        value,
                                      ),
                                    ),
                                  },
                                ),
                              ],
                            },
                          ),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "mt-3 space-y-1.5",
                        children: [
                          ["visible", "Mostrar a Faísca no app", Eye],
                          ["minimized", "Modo minimizado", EyeOff],
                          ["tipsEnabled", "Dicas contextuais", Lightbulb],
                        ].map(([key, label, Icon]) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className:
                                "flex items-center justify-between gap-2 rounded-token-sm border border-border/60 bg-elevated/15 px-3 py-2",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    className:
                                      "flex items-center gap-2 text-[10px] text-text",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Icon, {
                                        className: "h-3.5 w-3.5 text-primary",
                                      }),
                                      label,
                                    ],
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "input",
                                  {
                                    type: "checkbox",
                                    checked: draft[key],
                                    onChange: (event) =>
                                      setDraft({
                                        ...draft,
                                        [key]: event.target.checked,
                                      }),
                                    className:
                                      "accent-[rgb(var(--pf-primary-rgb))]",
                                  },
                                ),
                              ],
                            },
                            key,
                          ),
                        ),
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className: "mt-2 text-[9px] leading-relaxed text-muted",
                        children: [
                          "Atalho para mostrar/ocultar: ",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "font-mono",
                            children: "Ctrl+Shift+M",
                          }),
                          ". Dicas e reações são locais; nenhuma aparece em relatórios.",
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "lg:col-span-5",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className:
                          "text-[9px] uppercase tracking-[0.14em] text-muted",
                        children: [
                          "Acessórios (",
                          draft.equippedAccessories.length,
                          "/3)",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "mt-2 space-y-1.5",
                        children: mascot.accessories.map((accessory) => {
                          const unlockedAccessory =
                            mascot.state?.unlockedAccessoryIds.includes(
                              accessory.id,
                            ) ?? false;
                          const equipped = draft.equippedAccessories.includes(
                            accessory.id,
                          );
                          const unlockingAchievement =
                            accessory.unlockAchievementId
                              ? achievementsById.get(
                                  accessory.unlockAchievementId,
                                )
                              : void 0;
                          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className: cn(
                                "flex items-start gap-2 rounded-token-sm border px-2.5 py-2",
                                unlockedAccessory
                                  ? "border-border/60 bg-elevated/20"
                                  : "border-border/40 bg-elevated/10 opacity-65",
                              ),
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "input",
                                  {
                                    type: "checkbox",
                                    checked: equipped,
                                    disabled: !unlockedAccessory,
                                    onChange: () =>
                                      toggleAccessory(accessory.id),
                                    className:
                                      "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    className: "min-w-0 flex-1",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[10px] font-medium text-text",
                                        children: accessory.name["pt-BR"],
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "mt-0.5 block text-[8px] leading-relaxed text-muted",
                                        children: unlockedAccessory
                                          ? accessory.description["pt-BR"]
                                          : `Desbloqueie com “${unlockingAchievement?.definition.name["pt-BR"] ?? "uma conquista"}”.`,
                                      }),
                                    ],
                                  },
                                ),
                              ],
                            },
                            accessory.id,
                          );
                        }),
                      }),
                    ],
                  }),
                ],
              })
          : null,
        mascot.panelTab === "achievements"
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "space-y-3",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "flex flex-wrap items-center gap-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-[10px] text-muted",
                      children:
                        "Conquistas são apenas cosméticas. O XP sobe com ações reais confirmadas no app.",
                    }),
                    unseen.length > 0
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                          size: "sm",
                          variant: "ghost",
                          className: "ml-auto h-7 px-2 text-[9px]",
                          onClick: () => void markAllSeen(),
                          children: ["Marcar ", unseen.length, " como vistas"],
                        })
                      : null,
                  ],
                }),
                unlocked.length > 0
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                          className:
                            "mb-1.5 text-[9px] uppercase tracking-[0.14em] text-primary",
                          children: "Desbloqueadas",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                          className: "grid gap-2 md:grid-cols-2",
                          children: unlocked.map((entry) =>
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              AchievementCard,
                              {
                                entry,
                                onSeen: () =>
                                  void mascot.markAchievementSeen(
                                    entry.definition.id,
                                  ),
                              },
                              entry.definition.id,
                            ),
                          ),
                        }),
                      ],
                    })
                  : null,
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className:
                        "mb-1.5 text-[9px] uppercase tracking-[0.14em] text-muted",
                      children: "Em aberto",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className: "grid gap-2 md:grid-cols-2",
                      children: mascot.achievements
                        .filter((entry) => entry.progress === null)
                        .map((entry) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            AchievementCard,
                            {
                              entry,
                              onSeen: () => void 0,
                            },
                            entry.definition.id,
                          ),
                        ),
                    }),
                  ],
                }),
              ],
            })
          : null,
        mascot.panelTab === "tips"
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "space-y-3",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className:
                    "rounded-token border border-primary/25 bg-primary/5 p-3",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                      className:
                        "flex items-center gap-2 text-[11px] font-semibold text-text",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, {
                          className: "h-4 w-4 text-primary",
                        }),
                        " Dicas contextuais",
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "mt-1 text-[10px] leading-relaxed text-muted",
                      children:
                        "A Faísca aparece de vez em quando com uma dica baseada no estado real do app. Cada dica é mostrada uma vez e pode ser desligada em Faísca → Dicas contextuais.",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "space-y-1.5",
                  children: [
                    "mascot.tip.healthAlert",
                    "mascot.tip.backupMissing",
                    "mascot.tip.optimizeFirst",
                    "mascot.tip.customize",
                  ].map((key) =>
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "p",
                      {
                        className:
                          "rounded-token-sm border border-border/60 bg-elevated/15 px-3 py-2 text-[10px] leading-relaxed text-muted",
                        children: ["“", mascotTipText(key), "”"],
                      },
                      key,
                    ),
                  ),
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "flex items-center gap-2 text-[9px] text-muted",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                      className: "h-3 w-3 text-primary",
                    }),
                    "Dicas já vistas: ",
                    mascot.state?.seenTipIds.length ?? 0,
                  ],
                }),
                draft
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      size: "sm",
                      variant: "secondary",
                      icon: draft.tipsEnabled
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
                            className: "h-3.5 w-3.5",
                          })
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
                            className: "h-3.5 w-3.5",
                          }),
                      onClick: () =>
                        void mascot.updateCustomization({
                          ...draft,
                          tipsEnabled: !draft.tipsEnabled,
                        }),
                      children: draft.tipsEnabled
                        ? "Desligar dicas"
                        : "Ligar dicas",
                    })
                  : null,
              ],
            })
          : null,
      ],
    }),
  });
}
