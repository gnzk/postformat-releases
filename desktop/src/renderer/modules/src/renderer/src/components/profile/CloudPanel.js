// src/renderer/src/components/profile/CloudPanel.tsx
function CloudPanel({ profile }) {
  const { data } = profile;
  const cloud = data.cloud;
  const [passphrase, setPassphrase] = (0, import_react.useState)("");
  const [result, setResult] = (0, import_react.useState)(null);
  const [wipeOpen, setWipeOpen] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    if (data.security?.locked) setPassphrase("");
  }, [data.security?.locked]);
  (0, import_react.useEffect)(() => {
    if (!cloud?.enabled) setPassphrase("");
  }, [cloud?.enabled]);
  const sync = async () => {
    const syncResult = await profile.syncCloud(passphrase);
    setPassphrase("");
    if (syncResult) setResult(cloudResultText(syncResult));
  };
  const resolve = async (resolution) => {
    if (!cloud?.conflict) return;
    const resolved = await profile.resolveConflict(
      cloud.conflict.id,
      resolution,
    );
    if (resolved) setResult(cloudResultText(resolved));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "grid gap-4 lg:grid-cols-12",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "p-4 lg:col-span-7",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, {
                className: "h-4 w-4 text-info",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Sincronização E2EE",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: cloud?.configured ? "success" : "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: cloud?.configured
                  ? "conta Discord pronta"
                  : "requer Discord",
              }),
            ],
          }),
          !cloud
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-3 text-[10px] text-muted",
                children: "Lendo o estado da nuvem…",
              })
            : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "mt-4 space-y-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                    className:
                      "flex items-start gap-3 rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "checkbox",
                        checked: cloud.enabled,
                        disabled: !cloud.configured || data.busy,
                        onChange: (event) => {
                          profile
                            .configureCloud(event.target.checked)
                            .then(() => setResult(null));
                        },
                        className: "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                        "data-testid": "cloud-enabled",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className:
                              "block text-[11px] font-medium text-text",
                            children: "Habilitar sincronização",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className:
                              "mt-0.5 block text-[9px] leading-relaxed text-muted",
                            children:
                              "O perfil sobe como envelope AES-256-GCM cifrado no app. A frase E2EE não é persistida e o Supabase não consegue ler o conteúdo.",
                          }),
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex items-center gap-2 text-[9px] text-muted",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
                        className: "h-3.5 w-3.5 text-success",
                      }),
                      "E2EE obrigatório: ",
                      cloud.e2eeEnabled ? "ativo" : "inativo",
                      cloud.lastSyncedAt
                        ? ` · última sincronização ${formatDateTime(cloud.lastSyncedAt)}`
                        : "",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex flex-wrap gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "password",
                        value: passphrase,
                        onChange: (event) => setPassphrase(event.target.value),
                        placeholder: "Frase-senha E2EE",
                        "aria-label": "Frase-senha E2EE",
                        className:
                          "h-9 min-w-[180px] flex-1 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                        "data-testid": "cloud-passphrase",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "primary",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          RefreshCw,
                          { className: "h-3.5 w-3.5" },
                        ),
                        loading: data.busy,
                        disabled:
                          !data.active ||
                          !cloud.enabled ||
                          !cloud.configured ||
                          passphrase.length < 8,
                        onClick: () => void sync(),
                        "data-testid": "cloud-sync",
                        children: "Sincronizar",
                      }),
                    ],
                  }),
                  cloud.pendingChanges
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[9px] text-warning",
                        children:
                          "Há alterações locais ainda não sincronizadas ou um conflito pendente.",
                      })
                    : null,
                  cloud.conflict
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className:
                          "rounded-token-sm border border-warning/30 bg-warning/10 p-3",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[10px] font-semibold text-warning",
                            children: "Conflito de versões",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className:
                              "mt-1 text-[9px] leading-relaxed text-warning",
                            children: [
                              "Local: ",
                              formatDateTime(cloud.conflict.localUpdatedAt),
                              " · remoto:",
                              " ",
                              formatDateTime(cloud.conflict.remoteUpdatedAt),
                              cloud.conflict.externalDeviceLabel
                                ? ` · ${cloud.conflict.externalDeviceLabel}`
                                : "",
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                            className: "mt-2 flex flex-wrap gap-1",
                            children: [
                              "use-local",
                              "use-remote",
                              "keep-both",
                            ].map((resolution) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Button,
                                {
                                  size: "sm",
                                  variant: "ghost",
                                  className: "h-7 px-2 text-[9px]",
                                  disabled:
                                    data.busy ||
                                    !data.active ||
                                    !cloud.enabled ||
                                    !cloud.configured,
                                  onClick: () => void resolve(resolution),
                                  children:
                                    CONFLICT_RESOLUTION_LABELS[resolution],
                                },
                                resolution,
                              ),
                            ),
                          }),
                        ],
                      })
                    : null,
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex flex-wrap gap-2 border-t border-border/50 pt-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "ghost",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Trash2,
                          { className: "h-3.5 w-3.5" },
                        ),
                        disabled: !cloud.configured || data.busy,
                        onClick: () => setWipeOpen(true),
                        "data-testid": "cloud-wipe-open",
                        children: "Apagar dados da nuvem",
                      }),
                      !cloud.configured
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "text-[9px] text-muted",
                            children:
                              "Entre com Discord e configure o provider para usar a nuvem.",
                          })
                        : null,
                    ],
                  }),
                  result
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "rounded-token-sm border border-info/30 bg-info/10 px-3 py-2 text-[9px] leading-relaxed text-info",
                        children: result,
                      })
                    : null,
                ],
              }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "space-y-4 lg:col-span-5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudOff, {
                    className: "h-4 w-4 text-muted",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "O que nunca sobe",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children:
                  "Tokens de acesso, refresh token, service_role, frase E2EE, senha do cofre, caminhos locais, nome do PC e dados de hardware. A nuvem recebe apenas o envelope cifrado e metadados de versão.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Compartilhamento",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children:
                  "Links públicos de perfil não fazem parte desta fase. O contrato existe, mas a UI não simula compartilhamento.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[9px] text-muted",
                children:
                  "Conflitos usam a última versão conhecida e exigem uma frase E2EE já usada nesta sessão. Sem a frase, sincronize novamente antes de resolver.",
              }),
            ],
          }),
          data.error
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] text-danger",
                children: phase12ErrorText(data.error),
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: wipeOpen,
        title: "Apagar os perfis da nuvem?",
        description:
          "As linhas cifradas desta conta serão removidas do Supabase. O perfil local permanece.",
        confirmLabel: "Apagar nuvem",
        danger: true,
        dangerNote:
          "As linhas cifradas da nuvem serão apagadas; não há como desfazer.",
        loading: data.busy,
        acknowledgement:
          "Entendo que os perfis remotos serão apagados e que a sessão Discord continuará existindo.",
        onCancel: () => setWipeOpen(false),
        onConfirm: () => {
          profile.wipeCloud().then((success) => {
            if (success) {
              setWipeOpen(false);
              setPassphrase("");
              setResult("Dados da nuvem apagados.");
            }
          });
        },
      }),
    ],
  });
}
