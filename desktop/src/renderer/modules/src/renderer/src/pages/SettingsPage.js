// src/renderer/src/pages/SettingsPage.tsx
function ToggleRow({ label, description, checked, onChange }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex items-center justify-between gap-4 py-3",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "text-xs font-medium text-text",
            children: label,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-0.5 text-[11px] text-muted",
            children: description,
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
        type: "button",
        role: "switch",
        "aria-checked": checked,
        "aria-label": label,
        "aria-description": description,
        onClick: () => onChange(!checked),
        className: cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked
            ? "border-primary/40 bg-primary/80"
            : "border-border/80 bg-elevated",
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: cn(
              "absolute top-1 h-4 w-4 rounded-full bg-background shadow transition-transform",
              checked ? "translate-x-[24px]" : "translate-x-1",
            ),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "sr-only",
            children: label,
          }),
        ],
      }),
    ],
  });
}
var motionOptions = [
  {
    id: "system",
    label: "Sistema",
    description: "Respeita a preferência do Windows.",
  },
  {
    id: "reduced",
    label: "Reduzido",
    description: "Quase sem animações.",
  },
  {
    id: "full",
    label: "Completo",
    description: "Animações e fundo animado.",
  },
];
function SettingsPage({ info, helper, contractVersion }) {
  const presetId = useUiStore((state) => state.presetId);
  const setPreset = useUiStore((state) => state.setPreset);
  const motionPreference = useUiStore((state) => state.motionPreference);
  const setMotionPreference = useUiStore((state) => state.setMotionPreference);
  const animatedBackground = useUiStore((state) => state.animatedBackground);
  const setAnimatedBackground = useUiStore(
    (state) => state.setAnimatedBackground,
  );
  const sidebarCompact = useUiStore((state) => state.sidebarCompact);
  const setSidebarCompact = useUiStore((state) => state.setSidebarCompact);
  const resetOnboarding = useUiStore((state) => state.resetOnboarding);
  const resetPreferences = useUiStore((state) => state.resetPreferences);
  const { preset, reducedMotion } = useTheme();
  const update = useUpdateStatus();
  const [legalDocument, setLegalDocument] = (0, import_react.useState)(null);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-5 pb-8",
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
                children: "Preferências locais",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Ajustes da interface",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Personalize a aparência, o movimento e as preferências locais. Na versão instalada assinada, as atualizações podem ser baixadas automaticamente.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "success",
            className: "w-fit normal-case tracking-normal",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, {
                className: "h-3 w-3",
              }),
              " offline-first",
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-8",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "Tema",
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: "primary",
                    className: "ml-auto normal-case tracking-normal",
                    children: preset.name,
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "grid gap-2 p-4 sm:grid-cols-2 xl:grid-cols-3",
                children: THEME_PRESET_LIST.map((option) => {
                  const selected = option.id === presetId;
                  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "button",
                    {
                      type: "button",
                      onClick: () => setPreset(option.id),
                      "aria-pressed": selected,
                      className: cn(
                        "group relative rounded-token border p-3 text-left transition-all duration-200",
                        selected
                          ? "border-primary/60 bg-primary/10 shadow-token-glow"
                          : "border-border/60 bg-elevated/25 hover:border-primary/30",
                      ),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "flex items-center justify-between",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                              className: "flex gap-1",
                              children: [
                                option.tokens.primary,
                                option.tokens.secondary,
                                option.tokens.accent,
                              ].map((color) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "h-4 w-4 rounded-full border border-white/10",
                                    style: { backgroundColor: color },
                                  },
                                  color,
                                ),
                              ),
                            }),
                            selected
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "grid h-5 w-5 place-items-center rounded-full bg-primary text-background",
                                    children: /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsx)(Check, {
                                      className: "h-3 w-3",
                                      "aria-hidden": "true",
                                    }),
                                  },
                                )
                              : null,
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                          className: "mt-3 text-[11px] font-medium text-text",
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
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-4 lg:col-span-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpdatePanel, {
                update,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                        className: "h-4 w-4 text-primary",
                      }),
                      "Movimento e fundo",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "px-5 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[11px] font-medium text-text",
                        children: "Preferência de movimento",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "mt-2 grid gap-1.5",
                        children: motionOptions.map((option) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "button",
                            {
                              type: "button",
                              "aria-pressed": motionPreference === option.id,
                              onClick: () => setMotionPreference(option.id),
                              className: cn(
                                "flex items-center justify-between gap-2 rounded-token-sm border px-3 py-2 text-left transition-colors",
                                motionPreference === option.id
                                  ? "border-primary/40 bg-primary/10 text-text"
                                  : "border-border/60 bg-elevated/25 text-muted hover:text-text",
                              ),
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[11px] font-medium",
                                        children: option.label,
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[10px] text-muted",
                                        children: option.description,
                                      }),
                                    ],
                                  },
                                ),
                                motionPreference === option.id
                                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      Check,
                                      {
                                        className: "h-3.5 w-3.5 text-primary",
                                        "aria-hidden": "true",
                                      },
                                    )
                                  : null,
                              ],
                            },
                            option.id,
                          ),
                        ),
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "mt-2 border-t border-border/50",
                        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          ToggleRow,
                          {
                            label: "Fundo animado",
                            description: reducedMotion
                              ? "Desativado enquanto o movimento reduzido estiver ativo."
                              : "Orbes e gradiente em movimento suave.",
                            checked: animatedBackground,
                            onChange: setAnimatedBackground,
                          },
                        ),
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorCog, {
                        className: "h-4 w-4 text-primary",
                      }),
                      "Interface",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "px-5 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
                        label: "Sidebar compacta",
                        description: "Mostra apenas os ícones da navegação.",
                        checked: sidebarCompact,
                        onChange: setSidebarCompact,
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className:
                          "mt-2 flex flex-col gap-2 border-t border-border/50 pt-3",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "secondary",
                            size: "sm",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              RotateCcw,
                              { className: "h-3.5 w-3.5" },
                            ),
                            onClick: resetOnboarding,
                            children: "Rever apresentação inicial",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "ghost",
                            size: "sm",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              RotateCcw,
                              { className: "h-3.5 w-3.5" },
                            ),
                            onClick: resetPreferences,
                            children: "Restaurar preferências padrão",
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-5 py-3.5 text-xs font-semibold text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorCog, {
                    className: "h-4 w-4 text-primary",
                  }),
                  "Sobre esta instalação",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "grid gap-x-8 gap-y-2 px-5 py-4 text-[11px] sm:grid-cols-2 lg:grid-cols-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "font-mono text-[9px] uppercase tracking-[0.14em] text-muted",
                        children: "Aplicativo",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-1 font-mono text-text",
                        children: info ? `v${info.version}` : "—",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "font-mono text-[9px] uppercase tracking-[0.14em] text-muted",
                        children: "Contrato",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className: "mt-1 font-mono text-text",
                        children: ["v", contractVersion],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "font-mono text-[9px] uppercase tracking-[0.14em] text-muted",
                        children: "Helper",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-1 font-mono text-text",
                        children: helper
                          ? helperStateLabel(helper.state)
                          : "Verificando…",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "font-mono text-[9px] uppercase tracking-[0.14em] text-muted",
                        children: "Ambiente",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-1 font-mono text-text",
                        children: info
                          ? info.isPackaged
                            ? "empacotado"
                            : "desenvolvimento"
                          : "—",
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex flex-col gap-3 border-t border-border/50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "max-w-2xl text-[10px] leading-relaxed text-muted",
                    children:
                      "Preferências de interface ficam no armazenamento local. Perfis, login Discord, nuvem E2EE, cofre e backups são opcionais; nenhum dado do seu perfil sai do computador sem uma ação sua.",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex flex-wrap gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "ghost",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          FileText,
                          { className: "h-3.5 w-3.5" },
                        ),
                        onClick: () => setLegalDocument("terms"),
                        "data-testid": "legal-open-terms",
                        children: "Termos de uso",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "ghost",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          FileText,
                          { className: "h-3.5 w-3.5" },
                        ),
                        onClick: () => setLegalDocument("privacy"),
                        "data-testid": "legal-open-privacy",
                        children: "Privacidade",
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "border-t border-border/50 px-5 py-2.5 font-mono text-[9px] text-muted",
                children: [
                  brand.name,
                  " v",
                  info?.version ?? "—",
                  " · termos ",
                  brand.legal.termsVersion,
                  " · privacidade",
                  " ",
                  brand.legal.privacyVersion,
                ],
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalDialog, {
        open: legalDocument !== null,
        document: legalDocument ?? "terms",
        onClose: () => setLegalDocument(null),
      }),
    ],
  });
}
