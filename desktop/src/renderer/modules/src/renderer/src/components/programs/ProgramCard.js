// src/renderer/src/components/programs/ProgramCard.tsx
var CATEGORY_ICONS = {
  gaming: Gamepad2,
  development: CodeXml,
  office: BriefcaseBusiness,
  creator: Palette,
  student: GraduationCap,
  utilities: Wrench,
  browsers: Earth,
  media: Film,
  communication: MessageCircle,
  security: ShieldCheck,
  other: Package,
};
function ProgramCard({ pkg, selected, installed, disabled = false, onToggle }) {
  const Icon = CATEGORY_ICONS[pkg.category];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
    className: cn(
      "flex cursor-pointer items-start gap-3 rounded-token border bg-surface/55 p-3 transition-colors",
      selected
        ? "border-primary/60 bg-primary/5"
        : "border-border/70 hover:border-primary/30",
      disabled && "cursor-not-allowed opacity-70",
    ),
    "data-testid": `program-card-${pkg.id}`,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
        type: "checkbox",
        checked: selected,
        disabled,
        onChange: onToggle,
        "aria-label": `Selecionar ${pkg.name}`,
        "data-testid": `program-select-${pkg.id}`,
        className: "mt-1 accent-[rgb(var(--pf-primary-rgb))]",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className:
          "grid h-9 w-9 shrink-0 place-items-center rounded-token-sm border border-border/60 bg-elevated/50 text-primary",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
          className: "h-4 w-4",
          "aria-hidden": "true",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className: "min-w-0 flex-1",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className: "flex flex-wrap items-center gap-1.5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "text-[12px] font-semibold text-text",
                children: pkg.name,
              }),
              pkg.recommended
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: "primary",
                    className: "normal-case tracking-normal",
                    children: "recomendado",
                  })
                : null,
              installed
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: "success",
                    className: "normal-case tracking-normal",
                    children: "nome consta instalado",
                  })
                : null,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "mt-0.5 block text-[10px] text-muted",
            children: pkg.publisher,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "mt-1 block text-[10px] leading-relaxed text-muted",
            children: localizedText(pkg.description),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className: "mt-1.5 flex flex-wrap gap-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className:
                  "rounded-full border border-border/60 px-2 py-0.5 font-mono text-[8px] text-muted",
                children: PROGRAM_CATEGORY_LABELS[pkg.category],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className:
                  "rounded-full border border-border/60 px-2 py-0.5 font-mono text-[8px] text-muted",
                children: pkg.id,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
