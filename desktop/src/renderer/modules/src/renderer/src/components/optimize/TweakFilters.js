// src/renderer/src/components/optimize/TweakFilters.tsx
var STATUS_OPTIONS = [
  {
    value: "all",
    label: "Todos os estados",
  },
  {
    value: "applied",
    label: "Aplicados",
  },
  {
    value: "not-applied",
    label: "Não aplicados",
  },
  {
    value: "partial",
    label: "Parciais",
  },
  {
    value: "unknown",
    label: "Estado desconhecido",
  },
  {
    value: "unsupported",
    label: "Incompatíveis",
  },
];
var RISK_OPTIONS = [
  {
    value: "all",
    label: "Todos os riscos",
  },
  {
    value: "safe",
    label: "Seguro",
  },
  {
    value: "moderate",
    label: "Moderado",
  },
  {
    value: "advanced",
    label: "Avançado",
  },
];
var EFFECT_OPTIONS = [
  {
    value: "all",
    label: "Todos os efeitos",
  },
  {
    value: "high",
    label: "Efeito alto",
  },
  {
    value: "small",
    label: "Efeito pequeno",
  },
  {
    value: "questionable",
    label: "Efeito duvidoso",
  },
];
var selectClass =
  "h-9 rounded-token-sm border border-border/70 bg-elevated/40 px-2.5 text-[11px] text-text outline-none transition-colors focus:border-primary/50";
function TweakFiltersBar({ filters, onChange, filteredCount, totalCount }) {
  const hasFilters =
    filters.query.trim().length > 0 ||
    filters.status !== "all" ||
    filters.risk !== "all" ||
    filters.effect !== "all";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex flex-col gap-2 rounded-token border border-border/70 bg-surface/50 p-3 backdrop-blur-xl lg:flex-row lg:items-center",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className:
          "flex min-w-0 flex-1 items-center gap-2 rounded-token-sm border border-border/70 bg-elevated/35 px-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
            className: "h-3.5 w-3.5 shrink-0 text-muted",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
            value: filters.query,
            onChange: (event) =>
              onChange({
                ...filters,
                query: event.target.value,
              }),
            placeholder: "Buscar por nome, efeito ou tag…",
            "aria-label": "Buscar ajustes",
            "data-testid": "tweak-search",
            className:
              "h-9 min-w-0 flex-1 bg-transparent text-[11px] text-text outline-none placeholder:text-muted/60",
          }),
          filters.query
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Limpar busca",
                onClick: () =>
                  onChange({
                    ...filters,
                    query: "",
                  }),
                className:
                  "grid h-5 w-5 place-items-center rounded text-muted hover:text-text",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3 w-3",
                }),
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
            className: "hidden h-3.5 w-3.5 text-muted sm:block",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
            value: filters.status,
            onChange: (event) =>
              onChange({
                ...filters,
                status: event.target.value,
              }),
            "aria-label": "Filtrar por estado",
            "data-testid": "tweak-filter-status",
            className: selectClass,
            children: STATUS_OPTIONS.map((option) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "option",
                {
                  value: option.value,
                  children: option.label,
                },
                option.value,
              ),
            ),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
            value: filters.risk,
            onChange: (event) =>
              onChange({
                ...filters,
                risk: event.target.value,
              }),
            "aria-label": "Filtrar por risco",
            "data-testid": "tweak-filter-risk",
            className: selectClass,
            children: RISK_OPTIONS.map((option) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "option",
                {
                  value: option.value,
                  children: option.label,
                },
                option.value,
              ),
            ),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
            value: filters.effect,
            onChange: (event) =>
              onChange({
                ...filters,
                effect: event.target.value,
              }),
            "aria-label": "Filtrar por efeito",
            "data-testid": "tweak-filter-effect",
            className: selectClass,
            children: EFFECT_OPTIONS.map((option) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "option",
                {
                  value: option.value,
                  children: option.label,
                },
                option.value,
              ),
            ),
          }),
          hasFilters
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
                type: "button",
                onClick: () =>
                  onChange({
                    ...EMPTY_TWEAK_FILTERS,
                    category: filters.category,
                  }),
                "data-testid": "tweak-filter-clear",
                className: cn(
                  "flex h-9 items-center gap-1 rounded-token-sm px-2 text-[10px] text-muted transition-colors hover:text-text",
                ),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                    className: "h-3 w-3",
                  }),
                  " limpar",
                ],
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className:
              "ml-auto shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-muted",
            children: [filteredCount, " de ", totalCount],
          }),
        ],
      }),
    ],
  });
}
