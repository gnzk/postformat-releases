// src/renderer/src/components/ui.tsx
function Card({ className, children, ...props }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: cn(
      "rounded-token border border-border/70 bg-surface/65 shadow-token backdrop-blur-xl",
      className,
    ),
    ...props,
    children,
  });
}
var buttonVariants = {
  primary:
    "border-primary/40 bg-primary text-background shadow-token-glow hover:bg-primary/90 focus-visible:ring-primary",
  secondary:
    "border-border/80 bg-elevated/70 text-text hover:border-primary/40 hover:bg-elevated",
  ghost:
    "border-transparent bg-transparent text-muted hover:bg-elevated/60 hover:text-text",
  danger: "border-danger/40 bg-danger/15 text-danger hover:bg-danger/25",
};
var buttonSizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-sm",
};
function Button({
  className,
  variant = "secondary",
  size = "md",
  loading = false,
  icon,
  children,
  disabled,
  ...props
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
    className: cn(
      "inline-flex items-center justify-center gap-2 rounded-full border font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
      buttonVariants[variant],
      buttonSizes[size],
      className,
    ),
    disabled: disabled || loading,
    ...props,
    children: [
      loading
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
            className: "h-4 w-4 animate-spin",
            "aria-hidden": "true",
          })
        : icon,
      children,
    ],
  });
}
var badgeTones = {
  neutral: "border-border/80 bg-elevated/70 text-muted",
  primary: "border-primary/30 bg-primary/10 text-primary",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-danger/30 bg-danger/10 text-danger",
  info: "border-info/30 bg-info/10 text-info",
};
function Badge({ tone = "neutral", className, children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
    className: cn(
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
      badgeTones[tone],
      className,
    ),
    children,
  });
}
function StatusDot({ tone = "neutral", pulse = false }) {
  const colors = {
    neutral: "bg-muted",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
    primary: "bg-primary",
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
    className: "relative flex h-2 w-2",
    "aria-hidden": "true",
    children: [
      pulse
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-60",
              colors[tone],
            ),
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: cn(
          "relative inline-flex h-2 w-2 rounded-full",
          colors[tone],
        ),
      }),
    ],
  });
}
function ProgressRing({ value, size = 132, stroke = 10, label, caption }) {
  const normalized = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalized / 100) * circumference;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "relative grid place-items-center",
    style: {
      width: size,
      height: size,
    },
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
        width: size,
        height: size,
        className: "-rotate-90",
        "aria-hidden": "true",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
            cx: size / 2,
            cy: size / 2,
            r: radius,
            fill: "none",
            stroke: "rgb(var(--pf-border-rgb) / 0.65)",
            strokeWidth: stroke,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
            cx: size / 2,
            cy: size / 2,
            r: radius,
            fill: "none",
            stroke: "rgb(var(--pf-primary-rgb))",
            strokeLinecap: "round",
            strokeWidth: stroke,
            strokeDasharray: circumference,
            strokeDashoffset: offset,
            className: "transition-[stroke-dashoffset] duration-700 ease-out",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "absolute inset-0 grid place-items-center text-center",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className:
                "font-display text-4xl font-semibold tracking-tight text-text",
              children: Math.round(normalized),
            }),
            label
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className:
                    "mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted",
                  children: label,
                })
              : null,
            caption
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "mt-1 text-xs text-primary",
                  children: caption,
                })
              : null,
          ],
        }),
      }),
    ],
  });
}
function Skeleton({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: cn("animate-pulse rounded-token-sm bg-elevated/80", className),
  });
}
function SectionHeading({ eyebrow, title, description, action }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        children: [
          eyebrow
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[10px] uppercase tracking-[0.24em] text-secondary",
                children: eyebrow,
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
            className:
              "mt-1 font-display text-2xl font-semibold tracking-tight text-text",
            children: title,
          }),
          description
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children: description,
              })
            : null,
        ],
      }),
      action
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "flex shrink-0 items-center gap-2",
            children: action,
          })
        : null,
    ],
  });
}
function EmptyState({ icon, title, description, action }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex flex-col items-center justify-center rounded-token border border-dashed border-border/70 bg-elevated/25 px-6 py-10 text-center",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className:
          "grid h-11 w-11 place-items-center rounded-token border border-border/70 bg-elevated/70 text-primary",
        children: icon,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
        className: "mt-4 text-sm font-semibold text-text",
        children: title,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-1 max-w-md text-xs leading-relaxed text-muted",
        children: description,
      }),
      action
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "mt-4",
            children: action,
          })
        : null,
    ],
  });
}
