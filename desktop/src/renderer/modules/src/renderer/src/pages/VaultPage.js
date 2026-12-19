// src/renderer/src/pages/VaultPage.tsx
function VaultPage() {
  const { recordAchievement } = useMascot();
  const [state, setState] = (0, import_react.useState)(null);
  const [entries, setEntries] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const [createSecret, setCreateSecret] = (0, import_react.useState)("");
  const [createConfirm, setCreateConfirm] = (0, import_react.useState)("");
  const [unlockSecret, setUnlockSecret] = (0, import_react.useState)("");
  const [editorOpen, setEditorOpen] = (0, import_react.useState)(false);
  const [editorEntry, setEditorEntry] = (0, import_react.useState)(null);
  const [deleteTarget, setDeleteTarget] = (0, import_react.useState)(null);
  const [autoLock, setAutoLock] = (0, import_react.useState)(10);
  const [currentSecret, setCurrentSecret] = (0, import_react.useState)("");
  const [nextSecret, setNextSecret] = (0, import_react.useState)("");
  const [nextConfirm, setNextConfirm] = (0, import_react.useState)("");
  const loadEntries = (0, import_react.useCallback)(async () => {
    try {
      const list = unwrap(await getBridge().vault.list());
      setEntries(list);
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    }
  }, []);
  const loadState = (0, import_react.useCallback)(async () => {
    setLoading(true);
    try {
      const current = unwrap(await getBridge().vault.getState());
      setState(current);
      setAutoLock(current.settings.autoLockMinutes);
      if (current.initialized && !current.locked) await loadEntries();
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setLoading(false);
    }
  }, [loadEntries]);
  (0, import_react.useEffect)(() => {
    loadState();
  }, [loadState]);
  const createVault = async () => {
    setError(null);
    if (createSecret.length < 8) {
      setError("Use uma frase-senha com ao menos 8 caracteres.");
      return;
    }
    if (createSecret !== createConfirm) {
      setError("As frases não coincidem.");
      return;
    }
    setBusy(true);
    try {
      const next = unwrap(
        await getBridge().vault.create({
          secret: {
            type: "passphrase",
            value: createSecret,
          },
        }),
      );
      setState(next);
      setCreateSecret("");
      setCreateConfirm("");
      await loadEntries();
      recordAchievement("vault-created");
      setNotice("Cofre criado e desbloqueado nesta sessão.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const unlockVault = async () => {
    setError(null);
    setBusy(true);
    try {
      const next = unwrap(
        await getBridge().vault.unlock({
          secret: {
            type: "passphrase",
            value: unlockSecret,
          },
        }),
      );
      setState(next);
      setUnlockSecret("");
      await loadEntries();
      setNotice("Cofre desbloqueado.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const lockVault = async () => {
    setBusy(true);
    try {
      const next = unwrap(await getBridge().vault.lock());
      setState(next);
      setEntries([]);
      setEditorOpen(false);
      setEditorEntry(null);
      setNotice("Cofre bloqueado.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const openEntry = async (summary) => {
    setError(null);
    try {
      const entry = unwrap(await getBridge().vault.getEntry(summary.id));
      if (!entry) {
        setError("Entrada não encontrada.");
        return;
      }
      setEditorEntry(entry);
      setEditorOpen(true);
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    }
  };
  const saveEntry = async (content) => {
    setBusy(true);
    setError(null);
    try {
      unwrap(
        await getBridge().vault.saveEntry({
          ...(editorEntry ? { id: editorEntry.id } : {}),
          content,
        }),
      );
      setEditorOpen(false);
      setEditorEntry(null);
      await loadEntries();
      setNotice("Entrada salva no cofre cifrado.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const deleteEntry = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    setError(null);
    try {
      unwrap(
        await getBridge().vault.deleteEntry({
          id: deleteTarget.id,
          confirmed: true,
        }),
      );
      setDeleteTarget(null);
      await loadEntries();
      setNotice("Entrada excluída.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const saveAutoLock = async () => {
    setBusy(true);
    setError(null);
    try {
      const next = unwrap(
        await getBridge().vault.updateSettings({ autoLockMinutes: autoLock }),
      );
      setState(next);
      setNotice("Bloqueio automático atualizado.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const changeSecret = async () => {
    setError(null);
    if (nextSecret.length < 8 || nextSecret !== nextConfirm) {
      setError("A nova frase deve ter ao menos 8 caracteres e ser confirmada.");
      return;
    }
    setBusy(true);
    try {
      const next = unwrap(
        await getBridge().vault.changeSecret({
          currentSecret: {
            type: "passphrase",
            value: currentSecret,
          },
          nextSecret: {
            type: "passphrase",
            value: nextSecret,
          },
        }),
      );
      setState(next);
      setCurrentSecret("");
      setNextSecret("");
      setNextConfirm("");
      setNotice("Frase-senha do cofre alterada.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-8",
    "data-testid": "vault-page",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
        className:
          "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[10px] uppercase tracking-[0.24em] text-secondary",
                children: "Somente local",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Cofre",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Notas, licenças, contas e códigos de recuperação cifrados com AES-256-GCM. Nunca entra em logs, backups automáticos, perfil exportado ou nuvem.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "warning",
            className: "w-fit normal-case tracking-normal",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                className: "h-3 w-3",
              }),
              " sem recuperação sem a frase",
            ],
          }),
        ],
      }),
      error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-start justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-2.5 text-[11px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-start gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "mt-0.5 h-4 w-4 shrink-0",
                  }),
                  " ",
                  error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar erro",
                onClick: () => setError(null),
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      notice
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center justify-between gap-2 rounded-token border border-success/30 bg-success/10 px-4 py-2.5 text-[11px] text-success",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                children: notice,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar aviso",
                onClick: () => setNotice(null),
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      loading
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "grid gap-4 lg:grid-cols-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                className: "h-64 w-full lg:col-span-5",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                className: "h-64 w-full lg:col-span-7",
              }),
            ],
          })
        : !state?.initialized
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
              className: "mx-auto max-w-lg p-6",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "flex items-center gap-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, {
                      className: "h-5 w-5 text-primary",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                      className: "text-sm font-semibold text-text",
                      children: "Criar cofre local",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "mt-2 text-[10px] leading-relaxed text-muted",
                  children:
                    "A frase-senha protege o cofre. Ela não é armazenada. Se você esquecê-la, os itens não poderão ser recuperados.",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "mt-3 space-y-2",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "password",
                      value: createSecret,
                      onChange: (event) => setCreateSecret(event.target.value),
                      placeholder: "Frase-senha (mín. 8)",
                      "data-testid": "vault-create",
                      className:
                        "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "password",
                      value: createConfirm,
                      onChange: (event) => setCreateConfirm(event.target.value),
                      placeholder: "Confirmar frase-senha",
                      className:
                        "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      variant: "primary",
                      size: "sm",
                      className: "w-full",
                      loading: busy,
                      onClick: () => void createVault(),
                      children: "Criar cofre",
                    }),
                  ],
                }),
              ],
            })
          : state.locked
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "mx-auto max-w-lg p-6",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
                        className: "h-5 w-5 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                        className: "text-sm font-semibold text-text",
                        children: "Cofre bloqueado",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                        tone: "neutral",
                        className: "ml-auto normal-case tracking-normal",
                        children: [state.entryCount, " item(ns)"],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-2 text-[10px] text-muted",
                    children:
                      "Informe a frase-senha para desbloquear. O cofre volta a bloquear por inatividade.",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-3 space-y-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        type: "password",
                        value: unlockSecret,
                        onChange: (event) =>
                          setUnlockSecret(event.target.value),
                        placeholder: "Frase-senha",
                        "data-testid": "vault-unlock",
                        className:
                          "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                        onKeyDown: (event) => {
                          if (event.key === "Enter") unlockVault();
                        },
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                        variant: "primary",
                        size: "sm",
                        className: "w-full",
                        loading: busy,
                        onClick: () => void unlockVault(),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            LockOpen,
                            { className: "h-3.5 w-3.5" },
                          ),
                          " Desbloquear",
                        ],
                      }),
                    ],
                  }),
                ],
              })
            : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "grid gap-4 lg:grid-cols-12",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                    className: "lg:col-span-5",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className:
                          "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            KeyRound,
                            { className: "h-4 w-4 text-primary" },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-xs font-semibold text-text",
                            children: "Itens do cofre",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            className:
                              "ml-auto font-mono text-[9px] text-muted",
                            children: [entries.length, " item(ns)"],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                            variant: "ghost",
                            size: "sm",
                            onClick: () => void lockVault(),
                            "data-testid": "vault-lock",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Lock,
                                { className: "h-3.5 w-3.5" },
                              ),
                              " Bloquear",
                            ],
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "p-3",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "primary",
                            size: "sm",
                            className: "w-full",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Plus,
                              { className: "h-3.5 w-3.5" },
                            ),
                            onClick: () => {
                              setEditorEntry(null);
                              setEditorOpen(true);
                            },
                            "data-testid": "vault-new",
                            children: "Nova entrada",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                            className:
                              "mt-2 max-h-[420px] space-y-1 overflow-y-auto",
                            children:
                              entries.length === 0
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    EmptyState,
                                    {
                                      icon: /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(KeyRound, {
                                        className: "h-5 w-5",
                                      }),
                                      title: "Cofre vazio",
                                      description:
                                        "Adicione uma nota, licença, conta ou código de recuperação. Tudo fica cifrado localmente.",
                                    },
                                  )
                                : entries.map((entry) =>
                                    /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsxs)(
                                      "div",
                                      {
                                        role: "button",
                                        tabIndex: 0,
                                        "data-testid": `vault-entry-${entry.id}`,
                                        onClick: () => void openEntry(entry),
                                        onKeyDown: (event) => {
                                          if (
                                            event.key === "Enter" ||
                                            event.key === " "
                                          )
                                            openEntry(entry);
                                        },
                                        className:
                                          "flex w-full cursor-pointer items-start gap-2 rounded-token-sm border border-border/50 bg-elevated/20 px-2.5 py-2 text-left transition-colors hover:border-primary/30",
                                        children: [
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsxs)("span", {
                                            className: "min-w-0 flex-1",
                                            children: [
                                              /* @__PURE__ */ (0,
                                              import_jsx_runtime.jsxs)("span", {
                                                className:
                                                  "flex items-center gap-1.5",
                                                children: [
                                                  /* @__PURE__ */ (0,
                                                  import_jsx_runtime.jsx)(
                                                    "span",
                                                    {
                                                      className:
                                                        "truncate text-[10px] font-medium text-text",
                                                      children: entry.title,
                                                    },
                                                  ),
                                                  /* @__PURE__ */ (0,
                                                  import_jsx_runtime.jsx)(
                                                    Badge,
                                                    {
                                                      tone: "neutral",
                                                      className:
                                                        "normal-case tracking-normal",
                                                      children:
                                                        VAULT_TYPE_LABELS[
                                                          entry.type
                                                        ],
                                                    },
                                                  ),
                                                ],
                                              }),
                                              /* @__PURE__ */ (0,
                                              import_jsx_runtime.jsx)("span", {
                                                className:
                                                  "mt-0.5 block font-mono text-[8px] text-muted",
                                                children: formatDateTime(
                                                  entry.updatedAt,
                                                ),
                                              }),
                                            ],
                                          }),
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("button", {
                                            type: "button",
                                            "aria-label": "Excluir entrada",
                                            onClick: (event) => {
                                              event.stopPropagation();
                                              setDeleteTarget(entry);
                                            },
                                            className:
                                              "text-muted hover:text-danger",
                                            children: /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)(Trash2, {
                                              className: "h-3.5 w-3.5",
                                            }),
                                          }),
                                        ],
                                      },
                                      entry.id,
                                    ),
                                  ),
                          }),
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                    className: "lg:col-span-7",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className:
                          "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "text-xs font-semibold text-text",
                            children: editorOpen
                              ? editorEntry
                                ? "Editar entrada"
                                : "Nova entrada"
                              : "Conteúdo",
                          }),
                          editorOpen
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                Button,
                                {
                                  variant: "ghost",
                                  size: "sm",
                                  className: "ml-auto",
                                  onClick: () => {
                                    setEditorOpen(false);
                                    setEditorEntry(null);
                                  },
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      X,
                                      { className: "h-3.5 w-3.5" },
                                    ),
                                    " Fechar",
                                  ],
                                },
                              )
                            : null,
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "p-4",
                        children: editorOpen
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              VaultEntryForm,
                              {
                                entry: editorEntry,
                                busy,
                                onSave: (content) => void saveEntry(content),
                                onCancel: () => {
                                  setEditorOpen(false);
                                  setEditorEntry(null);
                                },
                              },
                              editorEntry?.id ?? "new",
                            )
                          : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "space-y-3",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className:
                                        "text-[10px] leading-relaxed text-muted",
                                      children:
                                        "Selecione uma entrada para ver o conteúdo ou crie uma nova. Nada é enviado para fora deste PC.",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "div",
                                    {
                                      className:
                                        "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("p", {
                                          className:
                                            "text-[10px] font-medium text-text",
                                          children: "Bloqueio automático",
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("div", {
                                          className:
                                            "mt-1 flex items-center gap-2",
                                          children: [
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("input", {
                                              type: "number",
                                              min: 1,
                                              max: 120,
                                              value: autoLock,
                                              onChange: (event) =>
                                                setAutoLock(
                                                  Number(event.target.value),
                                                ),
                                              className:
                                                "h-8 w-20 rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("span", {
                                              className:
                                                "text-[9px] text-muted",
                                              children: "minutos",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)(Button, {
                                              variant: "secondary",
                                              size: "sm",
                                              loading: busy,
                                              onClick: () =>
                                                void saveAutoLock(),
                                              children: "Salvar",
                                            }),
                                          ],
                                        }),
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "div",
                                    {
                                      className:
                                        "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("p", {
                                          className:
                                            "text-[10px] font-medium text-text",
                                          children: "Alterar frase-senha",
                                        }),
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsxs)("div", {
                                          className: "mt-1 space-y-1.5",
                                          children: [
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("input", {
                                              type: "password",
                                              value: currentSecret,
                                              onChange: (event) =>
                                                setCurrentSecret(
                                                  event.target.value,
                                                ),
                                              placeholder: "Frase atual",
                                              className:
                                                "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("input", {
                                              type: "password",
                                              value: nextSecret,
                                              onChange: (event) =>
                                                setNextSecret(
                                                  event.target.value,
                                                ),
                                              placeholder:
                                                "Nova frase (mín. 8)",
                                              className:
                                                "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("input", {
                                              type: "password",
                                              value: nextConfirm,
                                              onChange: (event) =>
                                                setNextConfirm(
                                                  event.target.value,
                                                ),
                                              placeholder:
                                                "Confirmar nova frase",
                                              className:
                                                "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)(Button, {
                                              variant: "secondary",
                                              size: "sm",
                                              loading: busy,
                                              onClick: () =>
                                                void changeSecret(),
                                              children: "Alterar frase",
                                            }),
                                          ],
                                        }),
                                      ],
                                    },
                                  ),
                                ],
                              },
                            ),
                      }),
                    ],
                  }),
                ],
              }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: deleteTarget !== null,
        title: "Excluir entrada do cofre?",
        description:
          "A exclusão é definitiva. Não há lixeira para itens do cofre.",
        confirmLabel: "Excluir",
        danger: true,
        loading: busy,
        acknowledgement:
          "Entendo que esta entrada será apagada permanentemente.",
        onCancel: () => setDeleteTarget(null),
        onConfirm: () => void deleteEntry(),
      }),
    ],
  });
}
