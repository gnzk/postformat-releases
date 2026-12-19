// src/renderer/src/components/settings/UpdatePanel.tsx
function UpdatePanel({ update }) {
  const { data } = update;
  const status = data.status;
  const busy = data.busy || isUpdateBusy(status);
  const [installOpen, setInstallOpen] = (0, import_react.useState)(false);
  const siteUrl = brand.links.website.trim();
  const hasPublicSite =
    siteUrl.startsWith("https://") && !siteUrl.includes("SEU_USUARIO_GITHUB");
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className:
          "flex flex-wrap items-center gap-2 border-b border-border/60 px-5 py-3.5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
            className: "h-4 w-4 text-primary",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "text-xs font-semibold text-text",
            children: "Atualizações",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
            tone: status ? updatePhaseTone(status.phase) : "neutral",
            className: "ml-auto normal-case tracking-normal",
            children: status ? updatePhaseLabel(status.phase) : "lendo canal",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "space-y-3 px-5 py-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-wrap items-center gap-x-5 gap-y-1 text-[10px]",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "text-muted",
                children: [
                  "Versão atual",
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "font-mono text-text",
                    children: status?.currentVersion ?? "—",
                  }),
                ],
              }),
              status?.availableVersion
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                    className: "text-muted",
                    children: [
                      "Disponível ",
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                        className: "font-mono text-text",
                        children: status.availableVersion,
                      }),
                    ],
                  })
                : null,
            ],
          }),
          status
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[10px] leading-relaxed text-muted",
                "data-testid": "update-status",
                children: updateMessageText(status),
              })
            : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[10px] text-muted",
                children: data.loading
                  ? "Lendo o estado do canal de atualização…"
                  : "O canal de atualização não respondeu.",
              }),
          status?.phase === "downloading"
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-1",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "h-1.5 overflow-hidden rounded-full bg-elevated",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "div",
                      {
                        className:
                          "h-full rounded-full bg-primary transition-[width]",
                        style: { width: `${status.progressPercent ?? 0}%` },
                      },
                    ),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className: "text-right font-mono text-[9px] text-muted",
                    children: [status.progressPercent ?? 0, "%"],
                  }),
                ],
              })
            : null,
          data.error
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-start gap-2 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "flex-1",
                    children: data.error,
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                    type: "button",
                    onClick: update.clearError,
                    "aria-label": "Fechar erro",
                    children: "×",
                  }),
                ],
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "secondary",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                loading: data.busy || status?.phase === "checking",
                disabled: !status?.canCheck || busy,
                onClick: () => void update.check(),
                "data-testid": "update-check",
                children: "Verificar atualizações",
              }),
              status?.canDownload
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "primary",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      Download,
                      { className: "h-3.5 w-3.5" },
                    ),
                    disabled: busy,
                    onClick: () => void update.download(),
                    "data-testid": "update-download",
                    children: "Baixar atualização",
                  })
                : null,
              status?.canInstall
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "primary",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, {
                      className: "h-3.5 w-3.5",
                    }),
                    disabled: busy,
                    onClick: () => setInstallOpen(true),
                    "data-testid": "update-install",
                    children: "Reiniciar e instalar",
                  })
                : null,
              hasPublicSite
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "ghost",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      MonitorDown,
                      { className: "h-3.5 w-3.5" },
                    ),
                    onClick: () => {
                      getBridge()
                        .app.openExternal(siteUrl)
                        .catch(() => void 0);
                    },
                    "data-testid": "update-open-site",
                    children: "Abrir site",
                  })
                : null,
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className:
              "flex items-start gap-2 text-[9px] leading-relaxed text-muted",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                className: "mt-0.5 h-3 w-3 shrink-0 text-success",
              }),
              "Verificação manual, sem download automático. O instalador precisa ter assinatura compatível com o publisherName do app-update.yml; caso contrário, o download é recusado.",
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: installOpen,
        title: "Instalar a atualização?",
        description:
          "O PostFormat será fechado, o instalador assinado será executado e o app reabrirá em seguida.",
        confirmLabel: "Reiniciar e instalar",
        loading: busy,
        onCancel: () => setInstallOpen(false),
        onConfirm: () => {
          update.install();
          setInstallOpen(false);
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "text-[10px] leading-relaxed text-muted",
          children:
            "Feche outros trabalhos antes de continuar. Perfis, cofre e backups locais não são enviados ao atualizador.",
        }),
      }),
    ],
  });
}
