// src/renderer/src/components/optimize/TweakCard.tsx
var CATEGORY_ICONS$1 = {
  privacy: LockKeyhole,
  debloat: Layers,
  performance: Zap,
  gaming: Gamepad2,
  input: MousePointer2,
  network: Earth,
  storage: HardDrive,
  services: Wrench,
  startup: Database,
  interface: MonitorCog,
};
var PROFILE_LABELS$1 = {
  gamer: "Gamer",
  work: "Trabalho",
  laptop: "Notebook",
  balanced: "Equilibrado",
  maximum: "Máximo",
};
function TweakCard({
  view,
  selected,
  onToggle,
  onRevert,
  index,
  reducedMotion,
}) {
  const [expanded, setExpanded] = (0, import_react.useState)(false);
  const { definition } = view;
  const Icon = CATEGORY_ICONS$1[definition.category];
  const selectable = isTweakSelectable(view);
  const issues = compatibilityIssuesText(view.compatibility.issues);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.article, {
    initial: reducedMotion
      ? false
      : {
          opacity: 0,
          y: 8,
        },
    animate: {
      opacity: 1,
      y: 0,
    },
    transition: reducedMotion
      ? { duration: 0 }
      : {
          duration: 0.22,
          delay: Math.min(index * 0.02, 0.2),
        },
    className: cn(
      "rounded-token border bg-surface/60 p-4 shadow-token backdrop-blur-xl transition-colors",
      selected
        ? "border-primary/60 ring-1 ring-primary/30"
        : "border-border/70",
      !view.compatibility.supported && "opacity-80",
    ),
    "data-testid": `tweak-card-${definition.id}`,
    "data-category": definition.category,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-start gap-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
            className: cn(
              "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border transition-colors",
              selectable
                ? "cursor-pointer border-border/80 bg-elevated/50"
                : "cursor-not-allowed border-border/50 bg-elevated/20",
            ),
            title: selectable
              ? "Selecionar para aplicar"
              : view.killSwitch
                ? "Desativado pelo catálogo"
                : !view.compatibility.supported
                  ? "Incompatível com este PC"
                  : "Já aplicado ou estado desconhecido",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                type: "checkbox",
                className: "sr-only",
                checked: selected,
                disabled: !selectable,
                "aria-label": `Selecionar ${localizedText(definition.name)}`,
                "data-testid": `tweak-select-${definition.id}`,
                onChange: onToggle,
              }),
              selected
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                    className: "h-3 w-3 text-primary",
                    "aria-hidden": "true",
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "h-1.5 w-1.5 rounded-full bg-muted/40",
                    "aria-hidden": "true",
                  }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-token-sm border border-border/60 bg-elevated/50 text-primary",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
              className: "h-4 w-4",
              "aria-hidden": "true",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0 flex-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex flex-wrap items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
                    className:
                      "min-w-0 truncate text-[13px] font-semibold text-text",
                    children: localizedText(definition.name),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: tweakStatusTone(view.status),
                    className: "normal-case tracking-normal",
                    children: tweakStatusLabel(view.status),
                  }),
                  view.drift
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                        tone: "warning",
                        className: "normal-case tracking-normal",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            CircleAlert,
                            { className: "h-3 w-3" },
                          ),
                          " desfeito pelo Windows",
                        ],
                      })
                    : null,
                  definition.irreversible
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                        tone: "danger",
                        className: "normal-case tracking-normal",
                        children: "irreversível",
                      })
                    : null,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 text-[11px] leading-relaxed text-muted",
                children: localizedText(definition.summary),
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-3 flex flex-wrap items-center gap-1.5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: riskBadgeTone(definition.risk),
            className: "normal-case tracking-normal",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
                className: "h-3 w-3",
              }),
              RISK_META[definition.risk].label,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: EFFECT_META[definition.effect].tone,
            className: "normal-case tracking-normal",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
                className: "h-3 w-3",
              }),
              EFFECT_META[definition.effect].label,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
            tone: "neutral",
            className: "normal-case tracking-normal",
            children: CATEGORY_META[definition.category].label,
          }),
          definition.requiresRestart
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "warning",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
                    className: "h-3 w-3",
                  }),
                  " reiniciar",
                ],
              })
            : null,
          definition.requiresElevation
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "neutral",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                    className: "h-3 w-3",
                  }),
                  " UAC",
                ],
              })
            : null,
        ],
      }),
      view.killSwitch
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "mt-3 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] leading-relaxed text-danger",
            children: [
              "Kill switch: ",
              localizedText(view.killSwitch.reason),
              view.killSwitch.replacementTweakId
                ? ` Alternativa sugerida: ${view.killSwitch.replacementTweakId}.`
                : "",
            ],
          })
        : null,
      !view.compatibility.supported && issues.length > 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "mt-3 rounded-token-sm border border-border/70 bg-elevated/30 px-3 py-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "flex items-center gap-1.5 text-[10px] font-medium text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
                    className: "h-3 w-3 text-warning",
                  }),
                  " Por que está indisponível",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
                className: "mt-1 space-y-0.5",
                children: issues.map((issue) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "li",
                    {
                      className: "text-[10px] leading-relaxed text-muted",
                      children: ["· ", issue],
                    },
                    issue,
                  ),
                ),
              }),
            ],
          })
        : null,
      expanded
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "mt-3 grid gap-2 border-t border-border/60 pt-3 sm:grid-cols-3",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "font-mono text-[9px] uppercase tracking-[0.14em] text-secondary",
                    children: "O que faz",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-1 text-[10px] leading-relaxed text-muted",
                    children: localizedText(definition.description.whatItDoes),
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "font-mono text-[9px] uppercase tracking-[0.14em] text-success",
                    children: "O que ganha",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-1 text-[10px] leading-relaxed text-muted",
                    children: localizedText(definition.description.gains),
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "font-mono text-[9px] uppercase tracking-[0.14em] text-warning",
                    children: "O que perde",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-1 text-[10px] leading-relaxed text-muted",
                    children: localizedText(definition.description.loses),
                  }),
                ],
              }),
              definition.recommendedFor.length > 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "sm:col-span-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "font-mono text-[9px] uppercase tracking-[0.14em] text-muted",
                        children: "Recomendado para",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-1 text-[10px] text-muted",
                        children: definition.recommendedFor
                          .map(
                            (profile) => PROFILE_LABELS$1[profile] ?? profile,
                          )
                          .join(" · "),
                      }),
                    ],
                  })
                : null,
              definition.tags.length > 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "flex flex-wrap gap-1 sm:col-span-3",
                    children: definition.tags.map((tag) =>
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "span",
                        {
                          className:
                            "rounded-full border border-border/60 px-2 py-0.5 font-mono text-[8px] text-muted",
                          children: tag,
                        },
                        tag,
                      ),
                    ),
                  })
                : null,
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-3 flex items-center justify-end gap-2",
        children: [
          view.status === "applied" || view.status === "partial"
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
                  className: "h-3.5 w-3.5",
                }),
                "data-testid": `tweak-revert-${definition.id}`,
                onClick: onRevert,
                children: "Reverter",
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "sm",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
              className: cn(
                "h-3.5 w-3.5 transition-transform",
                expanded && "rotate-180",
              ),
            }),
            "aria-expanded": expanded,
            "data-testid": `tweak-expand-${definition.id}`,
            onClick: () => setExpanded((value) => !value),
            children: expanded ? "Ocultar detalhes" : "Detalhes",
          }),
        ],
      }),
    ],
  });
}
