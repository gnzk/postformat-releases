// src/renderer/src/components/programs/WingetJobPanel.tsx
function WingetJobPanel({ job, onCancel }) {
  const running = job.status === "queued" || job.status === "running";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "rounded-token border border-border/70 bg-surface/60 p-4 shadow-token backdrop-blur-xl",
    "data-testid": "programs-job",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "text-[11px] font-semibold text-text",
            children: [
              job.action === "install"
                ? "Instalação"
                : job.action === "upgrade"
                  ? "Atualização"
                  : "Desinstalação",
              " ",
              "winget",
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: running
              ? "info"
              : job.status === "succeeded"
                ? "success"
                : "warning",
            className: "normal-case tracking-normal",
            children: [
              running
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
                    className: "h-3 w-3 animate-spin",
                  })
                : null,
              job.status,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className: "ml-auto font-mono text-[9px] text-muted",
            children: [job.overallPercent, "%"],
          }),
          running
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: onCancel,
                "data-testid": "programs-cancel",
                children: "Cancelar",
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "mt-2 h-1.5 overflow-hidden rounded-full bg-elevated",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className:
            "h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-500",
          style: { width: `${job.overallPercent}%` },
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "mt-3 max-h-64 divide-y divide-border/50 overflow-y-auto",
        children: job.packages.map((pkg) =>
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              className: "flex items-center gap-2 py-1.5",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className:
                    "min-w-0 flex-1 truncate font-mono text-[9px] text-text",
                  children: pkg.packageId,
                }),
                pkg.error
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                      className:
                        "flex items-center gap-1 text-[9px] text-danger",
                      title: pkg.error.messageKey,
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          CircleAlert,
                          { className: "h-3 w-3" },
                        ),
                        " falhou",
                      ],
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                      className: cn(
                        "font-mono text-[9px]",
                        pkg.status === "succeeded"
                          ? "text-success"
                          : pkg.status === "failed"
                            ? "text-danger"
                            : "text-muted",
                      ),
                      children: WINGET_JOB_STATUS_LABELS[pkg.status],
                    }),
              ],
            },
            pkg.packageId,
          ),
        ),
      }),
      job.status === "failed"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "mt-2 flex items-center gap-1.5 text-[10px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
                className: "h-3.5 w-3.5",
              }),
              " O winget recusou uma ou mais instalações. Veja o estado por pacote e tente novamente.",
            ],
          })
        : null,
    ],
  });
}
