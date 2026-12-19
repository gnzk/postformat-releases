// src/renderer/src/components/games/GameCard.tsx
function GameCard({ game, selected, onToggle, onRemove }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: cn(
      "flex items-start gap-3 rounded-token border bg-surface/55 p-3 transition-colors",
      selected ? "border-primary/60 bg-primary/5" : "border-border/70",
    ),
    "data-testid": `game-card-${game.id}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
        type: "checkbox",
        checked: selected,
        onChange: onToggle,
        "aria-label": `Selecionar ${game.name}`,
        "data-testid": `game-select-${game.id}`,
        className: "mt-1 accent-[rgb(var(--pf-primary-rgb))]",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className:
          "grid h-9 w-9 shrink-0 place-items-center rounded-token-sm border border-border/60 bg-elevated/50 text-primary",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, {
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
                className: "truncate text-[11px] font-semibold text-text",
                children: game.name,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "neutral",
                className: "normal-case tracking-normal",
                children: GAME_LAUNCHER_LABELS[game.launcher],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-0.5 truncate font-mono text-[9px] text-muted",
            title: game.installPath ?? "",
            children:
              game.installPath ??
              game.executableName ??
              "sem caminho registrado",
          }),
        ],
      }),
      onRemove
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "sm",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
              className: "h-3.5 w-3.5",
            }),
            onClick: onRemove,
            title: "Remover da biblioteca",
            children: "Remover",
          })
        : null,
    ],
  });
}
