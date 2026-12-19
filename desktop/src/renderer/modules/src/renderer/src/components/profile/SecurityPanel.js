// src/renderer/src/components/profile/SecurityPanel.tsx
function secretFromInput(value, preferred) {
  if (preferred === "pin")
    return /^\d{4,12}$/.test(value)
      ? {
          type: "pin",
          value,
        }
      : null;
  return value.length >= 8
    ? {
        type: "passphrase",
        value,
      }
    : null;
}
function detectSecret(value) {
  if (/^\d{4,12}$/.test(value))
    return {
      type: "pin",
      value,
    };
  return value.length >= 8
    ? {
        type: "passphrase",
        value,
      }
    : null;
}
function SecurityPanel({ profile, onApplyProfile }) {
  const { data } = profile;
  const security = data.security;
  const [setupMode, setSetupMode] = (0, import_react.useState)("passphrase");
  const [setupSecret, setSetupSecret] = (0, import_react.useState)("");
  const [autoLockMinutes, setAutoLockMinutes] = (0, import_react.useState)(10);
  const [unlockSecret, setUnlockSecret] = (0, import_react.useState)("");
  const [currentSecret, setCurrentSecret] = (0, import_react.useState)("");
  const [nextSecret, setNextSecret] = (0, import_react.useState)("");
  const [removeOpen, setRemoveOpen] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    if (!security?.locked) return;
    setSetupSecret("");
    setCurrentSecret("");
    setNextSecret("");
    setRemoveOpen(false);
  }, [security?.locked]);
  const setupValue = secretFromInput(setupSecret, setupMode);
  const unlockValue = detectSecret(unlockSecret);
  const currentValue = detectSecret(currentSecret);
  const nextValue = detectSecret(nextSecret);
  const unlock = async () => {
    if (!unlockValue) return;
    const result = await profile.unlock(unlockValue);
    if (result) {
      setUnlockSecret("");
      onApplyProfile(result);
    }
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                className: "h-4 w-4 text-success",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Segurança do perfil",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: security?.pinEnabled ? "success" : "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: security?.pinEnabled ? "protegido" : "sem bloqueio",
              }),
            ],
          }),
          !security
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-3 text-[10px] text-muted",
                children: "Lendo o estado de segurança…",
              })
            : security.pinEnabled
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "mt-4 space-y-3",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className:
                        "rounded-token-sm border border-border/60 bg-elevated/20 px-3 py-2 text-[10px] text-muted",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                          children: [
                            "Estado:",
                            " ",
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "strong",
                              {
                                className: "text-text",
                                children: security.locked
                                  ? "bloqueado"
                                  : "desbloqueado",
                              },
                            ),
                            " · ",
                            "Auto-lock: ",
                            security.autoLockMinutes,
                            " min",
                          ],
                        }),
                        security.lastUnlockedAt
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                              className: "mt-0.5 font-mono text-[8px]",
                              children: [
                                "último acesso ",
                                new Date(
                                  security.lastUnlockedAt,
                                ).toLocaleString("pt-BR"),
                              ],
                            })
                          : null,
                      ],
                    }),
                    security.locked
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "space-y-2",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className: "text-[10px] text-warning",
                              children:
                                "O perfil está bloqueado. Digite o PIN ou a frase-senha para abrir o conteúdo local.",
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "flex flex-wrap gap-2",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "input",
                                    {
                                      type: "password",
                                      value: unlockSecret,
                                      onChange: (event) =>
                                        setUnlockSecret(event.target.value),
                                      placeholder: "PIN ou frase-senha",
                                      "aria-label":
                                        "PIN ou frase-senha do perfil",
                                      className:
                                        "h-9 min-w-[180px] flex-1 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                                      "data-testid": "profile-unlock-secret",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Button,
                                    {
                                      size: "sm",
                                      variant: "primary",
                                      icon: /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(LockOpen, {
                                        className: "h-3.5 w-3.5",
                                      }),
                                      loading: data.busy,
                                      disabled: !unlockValue,
                                      onClick: () => void unlock(),
                                      "data-testid": "profile-unlock",
                                      children: "Desbloquear",
                                    },
                                  ),
                                ],
                              },
                            ),
                          ],
                        })
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          import_jsx_runtime.Fragment,
                          {
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "div",
                                {
                                  className: "flex flex-wrap gap-2",
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      Button,
                                      {
                                        size: "sm",
                                        variant: "secondary",
                                        icon: /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(Lock, {
                                          className: "h-3.5 w-3.5",
                                        }),
                                        loading: data.busy,
                                        onClick: () => void profile.lock(),
                                        "data-testid": "profile-lock",
                                        children: "Bloquear agora",
                                      },
                                    ),
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      Button,
                                      {
                                        size: "sm",
                                        variant: "ghost",
                                        onClick: () => setRemoveOpen(true),
                                        "data-testid":
                                          "profile-remove-lock-open",
                                        children: "Remover bloqueio",
                                      },
                                    ),
                                  ],
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "div",
                                {
                                  className: "border-t border-border/50 pt-3",
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "p",
                                      {
                                        className:
                                          "text-[10px] font-medium text-text",
                                        children: "Trocar PIN ou frase-senha",
                                      },
                                    ),
                                    /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsxs)("div", {
                                      className:
                                        "mt-2 grid gap-2 sm:grid-cols-2",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("input", {
                                          type: "password",
                                          value: currentSecret,
                                          onChange: (event) =>
                                            setCurrentSecret(
                                              event.target.value,
                                            ),
                                          placeholder: "Atual",
                                          "aria-label": "Segredo atual",
                                          className:
                                            "h-9 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("input", {
                                          type: "password",
                                          value: nextSecret,
                                          onChange: (event) =>
                                            setNextSecret(event.target.value),
                                          placeholder: "Novo (mín. 8)",
                                          "aria-label": "Novo segredo",
                                          className:
                                            "h-9 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                                        }),
                                      ],
                                    }),
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      Button,
                                      {
                                        size: "sm",
                                        variant: "secondary",
                                        className: "mt-2 w-full",
                                        loading: data.busy,
                                        disabled: !currentValue || !nextValue,
                                        onClick: () => {
                                          if (!currentValue || !nextValue)
                                            return;
                                          profile
                                            .changeSecret(
                                              currentValue,
                                              nextValue,
                                            )
                                            .then((success) => {
                                              if (success) {
                                                setCurrentSecret("");
                                                setNextSecret("");
                                              }
                                            });
                                        },
                                        "data-testid": "profile-change-secret",
                                        children: "Trocar segredo",
                                      },
                                    ),
                                  ],
                                },
                              ),
                            ],
                          },
                        ),
                  ],
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "mt-4 space-y-3",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-[10px] leading-relaxed text-muted",
                      children:
                        "Adicione um PIN ou frase-senha para bloquear o perfil local e reduzi-lo após inatividade. O perfil continua cifrado em repouso pelo DPAPI mesmo sem esta trava.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "grid gap-2 sm:grid-cols-2",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                          className: "block",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                children: "Tipo de segredo",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "select",
                              {
                                value: setupMode,
                                onChange: (event) =>
                                  setSetupMode(event.target.value),
                                className:
                                  "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "option",
                                    {
                                      value: "passphrase",
                                      children: "Frase-senha",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "option",
                                    {
                                      value: "pin",
                                      children: "PIN numérico",
                                    },
                                  ),
                                ],
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                          className: "block",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                children: "Auto-lock (min)",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "input",
                              {
                                type: "number",
                                min: 1,
                                max: 120,
                                value: autoLockMinutes,
                                onChange: (event) =>
                                  setAutoLockMinutes(
                                    Number(event.target.value),
                                  ),
                                className:
                                  "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                              },
                            ),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "password",
                      value: setupSecret,
                      onChange: (event) => setSetupSecret(event.target.value),
                      placeholder:
                        setupMode === "pin"
                          ? "PIN de 4 a 12 dígitos"
                          : "Frase-senha (mín. 8)",
                      "aria-label": "Novo segredo do perfil",
                      className:
                        "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                      "data-testid": "profile-setup-secret",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      size: "sm",
                      variant: "primary",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        KeyRound,
                        { className: "h-3.5 w-3.5" },
                      ),
                      loading: data.busy,
                      disabled: !setupValue || !data.active,
                      onClick: () => {
                        if (!setupValue) return;
                        profile
                          .setLock(setupValue, autoLockMinutes)
                          .then((success) => {
                            if (success) setSetupSecret("");
                          });
                      },
                      "data-testid": "profile-setup-lock",
                      children: "Ativar bloqueio",
                    }),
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Não é recuperação de conta",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children:
                  "O PIN/frase-senha protege o perfil local. O PostFormat não guarda uma cópia da senha, não envia sua senha ao Supabase e não pode recuperá-la. Exporte o perfil com uma frase-senha separada se precisar de uma cópia.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "O que fica cifrado",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children:
                  "Nome, descrição, aparência, preferências, conquistas, regras e histórico. A chave de dados é aleatória e protegida pelo Windows DPAPI; com trava, ela é embrulhada por scrypt + AES-GCM.",
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: removeOpen,
        title: "Remover o bloqueio do perfil?",
        description:
          "O perfil continuará cifrado pelo DPAPI, mas não pedirá PIN/frase-senha ao abrir.",
        confirmLabel: "Remover bloqueio",
        danger: true,
        dangerNote: null,
        loading: data.busy,
        acknowledgement:
          "Entendo que o bloqueio adicional será removido. A proteção DPAPI do Windows continua.",
        onCancel: () => setRemoveOpen(false),
        onConfirm: () => {
          if (!currentValue) return;
          profile.removeLock(currentValue).then((success) => {
            if (success) {
              setRemoveOpen(false);
              setCurrentSecret("");
            }
          });
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
          type: "password",
          value: currentSecret,
          onChange: (event) => setCurrentSecret(event.target.value),
          placeholder: "PIN ou frase-senha atual",
          "aria-label": "Segredo atual para remover bloqueio",
          className:
            "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
        }),
      }),
    ],
  });
}
