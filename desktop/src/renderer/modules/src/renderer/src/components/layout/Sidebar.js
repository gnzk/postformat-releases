// src/renderer/src/components/layout/Sidebar.tsx
function Sidebar({ activeNav, onNavigate, info, helper }) {
  const compact = useUiStore((state) => state.sidebarCompact);
  const setCompact = useUiStore((state) => state.setSidebarCompact);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
    className: cn(
      "relative z-20 flex shrink-0 flex-col border-r border-border/60 bg-surface/45 backdrop-blur-2xl transition-[width] duration-300 motion-reduce:transition-none",
      compact ? "w-[76px]" : "w-[248px]",
    ),
    "aria-label": "Navegação principal",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: cn(
          "flex items-center gap-3 px-4 pb-5 pt-5",
          compact && "justify-center px-3",
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {
            size: "sm",
            withSpark: !compact,
          }),
          !compact
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "min-w-0",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "truncate font-display text-base font-semibold tracking-tight text-text",
                    children: brand.name,
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "font-mono text-[9px] uppercase tracking-[0.2em] text-secondary",
                    children: "Controle Windows",
                  }),
                ],
              })
            : null,
        ],
      }),
      !compact
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "px-4 pb-3",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
              tone: "primary",
              className: "w-fit normal-case tracking-normal",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusDot, {
                  tone: "primary",
                  pulse: true,
                }),
                " Base segura",
              ],
            }),
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
        "aria-label": "Seções do aplicativo",
        className: "flex-1 space-y-0.5 overflow-y-auto px-2 pb-4",
        children: NAVIGATION_ITEMS.map((item) => {
          const active = item.id === activeNav;
          const Icon = item.icon;
          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              onClick: () => onNavigate(item.id),
              title: compact
                ? `${item.label} — ${item.description}`
                : item.description,
              "aria-label": item.label,
              "aria-current": active ? "page" : void 0,
              className: cn(
                "group relative flex w-full items-center gap-3 rounded-token-sm px-3 py-2 text-left transition-all duration-200",
                active
                  ? "bg-primary/10 text-text shadow-[inset_0_0_0_1px_rgb(var(--pf-primary-rgb)/0.18)]"
                  : "text-muted hover:bg-elevated/55 hover:text-text",
                compact && "justify-center px-2",
              ),
              children: [
                active
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className:
                        "absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-primary",
                    })
                  : null,
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
                  className: cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    active
                      ? "text-primary"
                      : "text-muted group-hover:text-text",
                  ),
                  "aria-hidden": "true",
                }),
                !compact
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                      className:
                        "flex min-w-0 flex-1 items-center justify-between gap-2",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                          className: "truncate text-[13px] font-medium",
                          children: item.label,
                        }),
                        !item.ready
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] text-muted/55",
                                children: item.phaseLabel,
                              },
                            )
                          : null,
                      ],
                    })
                  : null,
              ],
            },
            item.id,
          );
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: cn("border-t border-border/60 p-3", compact && "px-2"),
        children: [
          !compact
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "rounded-token-sm border border-border/60 bg-elevated/45 p-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusDot, {
                        tone:
                          helper?.state === "error"
                            ? "danger"
                            : helper?.state === "ready"
                              ? "success"
                              : "neutral",
                        pulse: helper?.state === "ready",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                        className: "text-[11px] font-medium text-text",
                        children: "Helper elevado",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-1 truncate font-mono text-[10px] text-muted",
                    children: helper
                      ? helperStateLabel(helper.state)
                      : "Verificando…",
                  }),
                ],
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: cn(
              "mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60",
              compact && "text-center",
            ),
            children: info ? `v${info.version}` : "—",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
        type: "button",
        onClick: () => setCompact(!compact),
        className:
          "absolute -right-3 top-20 grid h-6 w-6 place-items-center rounded-full border border-border/80 bg-surface text-muted shadow-token transition-colors hover:text-text",
        "aria-label": compact
          ? "Expandir barra lateral"
          : "Recolher barra lateral",
        "aria-expanded": !compact,
        title: compact ? "Expandir barra lateral" : "Recolher barra lateral",
        children: compact
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
              className: "h-3.5 w-3.5",
            })
          : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
              className: "h-3.5 w-3.5",
            }),
      }),
    ],
  });
}
