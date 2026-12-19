// src/renderer/src/components/overlays/CommandPalette.tsx
function CommandPalette({ open, onClose, onNavigate }) {
  const [query, setQuery] = (0, import_react.useState)("");
  const [selectedIndex, setSelectedIndex] = (0, import_react.useState)(0);
  const inputRef = (0, import_react.useRef)(null);
  const toggleMode = useUiStore((state) => state.toggleMode);
  const setPreset = useUiStore((state) => state.setPreset);
  const resetOnboarding = useUiStore((state) => state.resetOnboarding);
  const commands = (0, import_react.useMemo)(() => {
    return [
      ...NAVIGATION_ITEMS.map((item) => ({
        id: `nav:${item.id}`,
        label: item.label,
        description: item.description,
        keywords: item.keywords,
        group: "Navegação",
        icon: item.icon,
        run: () => onNavigate(item.id),
      })),
      {
        id: "action:toggle-theme",
        label: "Alternar tema claro/escuro",
        description: "Troca o tema base sem sair da tela.",
        keywords: ["tema", "escuro", "claro", "modo"],
        group: "Aparência",
        icon: Moon,
        run: toggleMode,
      },
      {
        id: "action:neon",
        label: "Tema Neon Roxo",
        description: "Aplica o preset padrão do PostFormat.",
        keywords: ["tema", "roxo", "neon"],
        group: "Aparência",
        icon: Palette,
        run: () => setPreset("neon-purple"),
      },
      {
        id: "action:apresentacao",
        label: "Rever apresentação inicial",
        description: "Abre novamente o tour de boas-vindas.",
        keywords: ["onboarding", "tour", "apresentacao"],
        group: "Ações",
        icon: RotateCcw,
        run: resetOnboarding,
      },
    ];
  }, [onNavigate, resetOnboarding, setPreset, toggleMode]);
  const filtered = (0, import_react.useMemo)(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return commands;
    return commands.filter((command) =>
      [command.label, command.description, command.group, ...command.keywords]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [commands, query]);
  (0, import_react.useEffect)(() => {
    if (!open) return;
    setQuery("");
    setSelectedIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);
  (0, import_react.useEffect)(() => {
    setSelectedIndex((index) =>
      Math.min(index, Math.max(filtered.length - 1, 0)),
    );
  }, [filtered.length]);
  if (!open) return null;
  const execute = (command) => {
    if (!command) return;
    command.run();
    onClose();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className:
      "fixed inset-0 z-[80] flex items-start justify-center bg-background/70 px-4 pt-[12vh] backdrop-blur-md",
    role: "presentation",
    onMouseDown: (event) => {
      if (event.target === event.currentTarget) onClose();
    },
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Paleta de comandos",
      "data-testid": "command-palette",
      className:
        "pf-pop-in w-full max-w-xl overflow-hidden rounded-token-lg border border-border/80 bg-surface/95 shadow-token backdrop-blur-2xl",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className:
            "flex items-center gap-3 border-b border-border/70 px-4 py-3",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
              className: "h-4 w-4 text-primary",
              "aria-hidden": "true",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
              ref: inputRef,
              value: query,
              onChange: (event) => setQuery(event.target.value),
              onKeyDown: (event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  onClose();
                  return;
                }
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setSelectedIndex((index) =>
                    filtered.length === 0 ? 0 : (index + 1) % filtered.length,
                  );
                  return;
                }
                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setSelectedIndex((index) =>
                    filtered.length === 0
                      ? 0
                      : (index - 1 + filtered.length) % filtered.length,
                  );
                  return;
                }
                if (event.key === "Enter") {
                  event.preventDefault();
                  execute(filtered[selectedIndex]);
                }
              },
              placeholder: "Buscar páginas e ações…",
              "aria-label": "Buscar comandos",
              className:
                "min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted/60",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
              className:
                "rounded-md border border-border/70 bg-elevated/70 px-1.5 py-0.5 font-mono text-[9px] text-muted",
              children: "ESC",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "max-h-[min(52vh,420px)] overflow-y-auto p-2",
          children:
            filtered.length === 0
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "px-3 py-8 text-center text-xs text-muted",
                  children: ["Nenhum comando encontrado para “", query, "”."],
                })
              : filtered.map((command, index) => {
                  const Icon = command.icon;
                  const active = index === selectedIndex;
                  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "button",
                    {
                      type: "button",
                      onMouseEnter: () => setSelectedIndex(index),
                      onClick: () => execute(command),
                      className: cn(
                        "flex w-full items-center gap-3 rounded-token-sm px-3 py-2.5 text-left transition-colors",
                        active
                          ? "bg-primary/10 text-text"
                          : "text-muted hover:bg-elevated/60 hover:text-text",
                      ),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                          className: cn(
                            "grid h-8 w-8 shrink-0 place-items-center rounded-token-sm border",
                            active
                              ? "border-primary/30 bg-primary/10 text-primary"
                              : "border-border/70 bg-elevated/60 text-muted",
                          ),
                          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Icon,
                            {
                              className: "h-4 w-4",
                              "aria-hidden": "true",
                            },
                          ),
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                          className: "min-w-0 flex-1",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "span",
                              {
                                className: "flex items-center gap-2",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "span",
                                    {
                                      className:
                                        "truncate text-[13px] font-medium",
                                      children: command.label,
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Badge,
                                    {
                                      tone: "neutral",
                                      className:
                                        "hidden normal-case tracking-normal sm:inline-flex",
                                      children: command.group,
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "mt-0.5 block truncate text-[11px] text-muted",
                                children: command.description,
                              },
                            ),
                          ],
                        }),
                        active
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              CornerDownLeft,
                              {
                                className: "h-3.5 w-3.5 shrink-0 text-primary",
                                "aria-hidden": "true",
                              },
                            )
                          : null,
                      ],
                    },
                    command.id,
                  );
                }),
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className:
            "flex items-center justify-between border-t border-border/70 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/60",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              children: "↑ ↓ navegar · Enter executar",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              children: "PostFormat",
            }),
          ],
        }),
      ],
    }),
  });
}
