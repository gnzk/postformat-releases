// src/renderer/src/components/overlays/Onboarding.tsx
var featuredPresets = THEME_PRESET_LIST.filter((preset) =>
  ["neon-purple", "cyan-cyber", "gamer-red", "clean-white"].includes(preset.id),
);
var principles = [
  {
    icon: ShieldCheck,
    title: "Segurança não é ajuste",
    description:
      "Defender, Firewall, UAC, SmartScreen, Secure Boot e atualizações de segurança nunca são desativados.",
  },
  {
    icon: Sparkles,
    title: "Reversível de verdade",
    description:
      "Cada operação captura o valor anterior. Você desfaz um ajuste, um lote inteiro ou tudo.",
  },
  {
    icon: WifiOff,
    title: "Local por padrão",
    description:
      "Sem telemetria. O catálogo remoto é assinado e falha para o cache/embutido quando algo não confere.",
  },
];
function Onboarding() {
  const [step, setStep] = (0, import_react.useState)(0);
  const presetId = useUiStore((state) => state.presetId);
  const setPreset = useUiStore((state) => state.setPreset);
  const complete = useUiStore((state) => state.completeOnboarding);
  const finish = () => {
    complete();
    getBridge()
      .profile.completeOnboarding()
      .catch(() => void 0);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    "data-testid": "onboarding",
    className:
      "fixed inset-0 z-[90] flex items-center justify-center bg-background/80 px-4 py-8 backdrop-blur-xl",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "Boas-vindas ao PostFormat",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className:
        "pf-pop-in relative max-h-[calc(100vh-3rem)] w-full max-w-3xl overflow-y-auto rounded-token-lg border border-border/80 bg-surface/95 shadow-token backdrop-blur-2xl",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "pf-onboarding-glow",
          "aria-hidden": "true",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className:
            "relative flex items-center justify-between border-b border-border/60 px-6 py-4",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex items-center gap-3",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faisca, {
                  state: "happy",
                  color: brand.mascot.defaultColor,
                  size: 44,
                  animated: true,
                  label: `${brand.mascot.defaultName}, mascote do ${brand.name}`,
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className:
                        "font-mono text-[9px] uppercase tracking-[0.22em] text-secondary",
                      children: "Primeiros passos",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "font-display text-sm font-semibold text-text",
                      children: brand.name,
                    }),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              variant: "ghost",
              size: "sm",
              onClick: finish,
              "data-testid": "onboarding-skip",
              children: "Pular",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "relative px-6 py-7 sm:px-9",
          children: [
            step === 0
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "pf-step-in",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                      tone: "primary",
                      className: "normal-case tracking-normal",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                          className: "h-3 w-3",
                        }),
                        " Seu PC, do seu jeito",
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                      className:
                        "mt-5 max-w-xl font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl",
                      children:
                        "Um painel só para preparar, otimizar e manter o Windows.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className:
                        "mt-3 max-w-xl text-sm leading-relaxed text-muted",
                      children:
                        "O PostFormat mostra o estado real do PC, explica cada ajuste e guarda o caminho de volta. Nada é aplicado sem a sua escolha.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className: "mt-7 grid gap-3 sm:grid-cols-3",
                      children: principles.map(
                        ({ icon: Icon, title, description }) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "div",
                            {
                              className:
                                "rounded-token border border-border/70 bg-elevated/45 p-4",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  Icon,
                                  {
                                    className: "h-5 w-5 text-primary",
                                    "aria-hidden": "true",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "h3",
                                  {
                                    className:
                                      "mt-3 text-xs font-semibold text-text",
                                    children: title,
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className:
                                      "mt-1 text-[11px] leading-relaxed text-muted",
                                    children: description,
                                  },
                                ),
                              ],
                            },
                            title,
                          ),
                      ),
                    }),
                  ],
                })
              : null,
            step === 1
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "pf-step-in",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                      tone: "primary",
                      className: "normal-case tracking-normal",
                      children: "Aparência",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                      className:
                        "mt-5 font-display text-3xl font-semibold tracking-tight text-text",
                      children: "Escolha o ponto de partida.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "mt-2 text-sm text-muted",
                      children:
                        "Você poderá trocar tudo depois em Ajustes ou em Personalizar.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className: "mt-6 grid gap-3 sm:grid-cols-2",
                      children: featuredPresets.map((preset) => {
                        const selected = preset.id === presetId;
                        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          "button",
                          {
                            type: "button",
                            onClick: () => setPreset(preset.id),
                            "aria-pressed": selected,
                            className: cn(
                              "group relative overflow-hidden rounded-token border p-4 text-left transition-all duration-200",
                              selected
                                ? "border-primary/60 bg-primary/10 shadow-token-glow"
                                : "border-border/70 bg-elevated/40 hover:border-primary/35",
                            ),
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "div",
                                {
                                  className:
                                    "flex items-center justify-between",
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "div",
                                      {
                                        className: "flex gap-1.5",
                                        children: [
                                          preset.tokens.primary,
                                          preset.tokens.secondary,
                                          preset.tokens.accent,
                                        ].map((color) =>
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)(
                                            "span",
                                            {
                                              className:
                                                "h-5 w-5 rounded-full border border-white/10",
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
                                            "grid h-6 w-6 place-items-center rounded-full bg-primary text-background",
                                          children: /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)(Check, {
                                            className: "h-3.5 w-3.5",
                                            "aria-hidden": "true",
                                          }),
                                        })
                                      : null,
                                  ],
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                                className:
                                  "mt-4 text-sm font-semibold text-text",
                                children: preset.name,
                              }),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                                className:
                                  "mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted",
                                children:
                                  preset.mode === "dark" ? "Escuro" : "Claro",
                              }),
                            ],
                          },
                          preset.id,
                        );
                      }),
                    }),
                  ],
                })
              : null,
            step === 2
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "pf-step-in",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                      tone: "success",
                      className: "normal-case tracking-normal",
                      children: "Tudo pronto",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                      className:
                        "mt-5 font-display text-3xl font-semibold tracking-tight text-text",
                      children: "O painel está aberto.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className:
                        "mt-2 max-w-xl text-sm leading-relaxed text-muted",
                      children:
                        "Comece pelo Início para ver a pontuação, o hardware e o estado da rede. As telas de otimização, backup e saúde chegam nas próximas fases — sem prometer atalhos mágicos.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className:
                        "mt-6 rounded-token border border-border/70 bg-elevated/45 p-4",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className:
                            "flex items-center gap-2 text-xs font-medium text-text",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              ShieldCheck,
                              {
                                className: "h-4 w-4 text-success",
                                "aria-hidden": "true",
                              },
                            ),
                            "Princípio do produto",
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                          className:
                            "mt-2 text-[11px] leading-relaxed text-muted",
                          children:
                            "Nenhum ajuste desativa proteções do Windows. Toda alteração tem explicação, classificação de efeito e rollback.",
                        }),
                      ],
                    }),
                  ],
                })
              : null,
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className:
            "relative flex flex-col gap-4 border-t border-border/60 px-6 py-4 sm:flex-row sm:items-center sm:justify-between",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className: "flex items-center gap-1.5",
              "aria-label": `Etapa ${step + 1} de 3`,
              children: [0, 1, 2].map((index) =>
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "span",
                  {
                    className: cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      index === step ? "w-7 bg-primary" : "w-1.5 bg-border",
                    ),
                  },
                  index,
                ),
              ),
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex items-center justify-end gap-2",
              children: [
                step > 0
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      variant: "ghost",
                      size: "sm",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        ArrowLeft,
                        { className: "h-3.5 w-3.5" },
                      ),
                      onClick: () => setStep((value) => Math.max(0, value - 1)),
                      children: "Voltar",
                    })
                  : null,
                step < 2
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      variant: "primary",
                      size: "sm",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        ArrowRight,
                        { className: "h-3.5 w-3.5" },
                      ),
                      onClick: () => setStep((value) => Math.min(2, value + 1)),
                      children: "Continuar",
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      variant: "primary",
                      size: "sm",
                      "data-testid": "onboarding-finish",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
                        className: "h-3.5 w-3.5",
                      }),
                      onClick: finish,
                      children: "Abrir painel",
                    }),
              ],
            }),
          ],
        }),
      ],
    }),
  });
}
