// src/renderer/src/pages/BackupPage.tsx
var SUPPORTED_SETTINGS = [
  {
    id: "gitconfig",
    label: ".gitconfig",
    description: "Configuração global do Git, se existir.",
  },
  {
    id: "vscode",
    label: "VS Code",
    description: "Pasta User do VS Code (settings, keybindings e snippets).",
  },
  {
    id: "browser-favorites",
    label: "Favoritos de navegador",
    description: "Arquivo Bookmarks do Edge e do Chrome.",
  },
];
function jobPercent(record) {
  if (!record) return 0;
  if (record.totalBytes > 0)
    return Math.min(
      100,
      Math.round((record.copiedBytes / record.totalBytes) * 100),
    );
  if (record.totalFiles > 0)
    return Math.min(
      100,
      Math.round((record.copiedFiles / record.totalFiles) * 100),
    );
  return 0;
}
function BackupPage({ onNavigate }) {
  const mascot = useMascot();
  const { data, start, cancel, verify, restore, refreshHistory, clearError } =
    useBackupData();
  const lastJobStatus = (0, import_react.useRef)(null);
  const [presetId, setPresetId] = (0, import_react.useState)("custom");
  const [includePaths, setIncludePaths] = (0, import_react.useState)([]);
  const [destination, setDestination] = (0, import_react.useState)(null);
  const [settingsCategories, setSettingsCategories] = (0,
  import_react.useState)([]);
  const [includeSaves, setIncludeSaves] = (0, import_react.useState)(true);
  const [selectedGameIds, setSelectedGameIds] = (0, import_react.useState)([]);
  const [games, setGames] = (0, import_react.useState)([]);
  const [detectedSaves, setDetectedSaves] = (0, import_react.useState)([]);
  const [savesBusy, setSavesBusy] = (0, import_react.useState)(false);
  const [options, setOptions] = (0, import_react.useState)({
    incremental: true,
    verify: "sample",
    preserveTimestamps: true,
    maxConcurrency: 2,
    followSymlinks: false,
  });
  const [encryptionEnabled, setEncryptionEnabled] = (0, import_react.useState)(
    false,
  );
  const [passphrase, setPassphrase] = (0, import_react.useState)("");
  const [confirmPassphrase, setConfirmPassphrase] = (0, import_react.useState)(
    "",
  );
  const [preview, setPreview] = (0, import_react.useState)(null);
  const [previewSignature, setPreviewSignature] = (0, import_react.useState)(
    null,
  );
  const [previewBusy, setPreviewBusy] = (0, import_react.useState)(false);
  const [previewError, setPreviewError] = (0, import_react.useState)(null);
  const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const [localError, setLocalError] = (0, import_react.useState)(null);
  const [restoreRecord, setRestoreRecord] = (0, import_react.useState)(null);
  const [restoreDestination, setRestoreDestination] = (0,
  import_react.useState)(null);
  const [restorePassphrase, setRestorePassphrase] = (0, import_react.useState)(
    "",
  );
  const [restoreBusy, setRestoreBusy] = (0, import_react.useState)(false);
  const [restoreNotice, setRestoreNotice] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    let active = true;
    (async () => {
      try {
        const library = unwrap(await getBridge().games.getLibrary());
        if (active) setGames(library);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);
  const selection = (0, import_react.useMemo)(
    () => ({
      includePaths: [...includePaths],
      includeSaves,
      gameIds: [...selectedGameIds],
      settingsCategories: [...settingsCategories],
    }),
    [includePaths, includeSaves, selectedGameIds, settingsCategories],
  );
  const previewRequest = (0, import_react.useMemo)(
    () =>
      destination
        ? {
            selection,
            destination: {
              path: destination,
              kind: "other",
            },
            options,
          }
        : null,
    [destination, options, selection],
  );
  const signature = previewRequest ? JSON.stringify(previewRequest) : "";
  const previewCurrent = Boolean(preview && previewSignature === signature);
  const hasSources =
    includePaths.length > 0 ||
    settingsCategories.length > 0 ||
    (includeSaves && selectedGameIds.length > 0);
  const passphraseValid =
    !encryptionEnabled ||
    (passphrase.length >= 8 && passphrase === confirmPassphrase);
  const error = localError ?? previewError ?? data.error;
  const clearErrors = () => {
    setLocalError(null);
    setPreviewError(null);
    clearError();
  };
  const applyPreset = (id) => {
    setPresetId(id);
    setPreview(null);
    setPreviewSignature(null);
    if (id === "quick") {
      setIncludeSaves(true);
      setSettingsCategories(["gitconfig", "vscode", "browser-favorites"]);
      setOptions((current) => ({
        ...current,
        incremental: true,
        verify: "sample",
      }));
    } else if (id === "full") {
      setIncludeSaves(true);
      setSettingsCategories(SUPPORTED_SETTINGS.map((item) => item.id));
      setOptions((current) => ({
        ...current,
        incremental: true,
        verify: "full",
      }));
    } else if (id === "games") {
      setIncludeSaves(true);
      setSettingsCategories([]);
      setOptions((current) => ({
        ...current,
        incremental: true,
        verify: "sample",
      }));
    }
  };
  const addPath = (path) => {
    setIncludePaths((current) =>
      current.includes(path) ? current : [...current, path],
    );
    setPreview(null);
    setPreviewSignature(null);
  };
  const pickFolder = async () => {
    try {
      const picked = unwrap(
        await getBridge().dialogs.pickDirectory({ title: "Incluir no backup" }),
      );
      if (picked) addPath(picked);
    } catch (cause) {
      setLocalError(friendlyBridgeError(cause));
    }
  };
  const pickFiles = async () => {
    try {
      const picked = unwrap(
        await getBridge().dialogs.pickFiles({
          title: "Incluir arquivos no backup",
        }),
      );
      for (const path of picked) addPath(path);
    } catch (cause) {
      setLocalError(friendlyBridgeError(cause));
    }
  };
  const pickDestination = async () => {
    try {
      const picked = unwrap(
        await getBridge().dialogs.pickDirectory({
          title: "Escolher destino do backup",
        }),
      );
      if (picked) {
        setDestination(picked);
        setPreview(null);
        setPreviewSignature(null);
      }
    } catch (cause) {
      setLocalError(friendlyBridgeError(cause));
    }
  };
  const toggleCategory = (category) => {
    setSettingsCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
    setPreview(null);
    setPreviewSignature(null);
  };
  const toggleGame = (gameId) => {
    setSelectedGameIds((current) =>
      current.includes(gameId)
        ? current.filter((item) => item !== gameId)
        : [...current, gameId],
    );
    setPreview(null);
    setPreviewSignature(null);
  };
  const runPreview = async () => {
    if (!previewRequest) {
      setLocalError("Escolha um destino antes de pré-visualizar.");
      return;
    }
    if (!hasSources) {
      setLocalError(
        "Adicione ao menos uma pasta, arquivo, save ou configuração.",
      );
      return;
    }
    setPreviewBusy(true);
    setPreviewError(null);
    setLocalError(null);
    try {
      const result = unwrap(await getBridge().backup.preview(previewRequest));
      setPreview(result);
      setPreviewSignature(signature);
    } catch (cause) {
      setPreviewError(friendlyBridgeError(cause));
      setPreview(null);
      setPreviewSignature(null);
    } finally {
      setPreviewBusy(false);
    }
  };
  const detectSaves = async () => {
    if (selectedGameIds.length === 0) return;
    setSavesBusy(true);
    try {
      const result = unwrap(await getBridge().saves.detect(selectedGameIds));
      setDetectedSaves(result);
    } catch (cause) {
      setLocalError(friendlyBridgeError(cause));
    } finally {
      setSavesBusy(false);
    }
  };
  const handleStart = async () => {
    if (!previewRequest || !previewCurrent) return;
    if (encryptionEnabled && !passphraseValid) {
      setLocalError(
        "A frase-senha deve ter ao menos 8 caracteres e ser confirmada.",
      );
      setConfirmOpen(false);
      return;
    }
    const request = {
      ...previewRequest,
      encryption: {
        enabled: encryptionEnabled,
        ...(encryptionEnabled ? { passphrase } : {}),
      },
    };
    if (await start(request)) {
      setConfirmOpen(false);
      setNotice("Backup iniciado. O progresso aparece abaixo.");
      setPassphrase("");
      setConfirmPassphrase("");
      mascot.react("backup-started");
    }
  };
  const handleVerify = async (record, mode) => {
    const result = await verify(record.id, mode);
    if (result)
      setNotice(
        result.status === "failed"
          ? `Verificação falhou: ${result.missingFiles} ausente(s), ${result.mismatchedFiles} com hash diferente.`
          : `Verificação ${mode === "full" ? "completa" : "por amostra"} concluída em ${result.filesChecked} arquivo(s).`,
      );
  };
  const openRestore = (record) => {
    setRestoreRecord(record);
    setRestoreDestination(null);
    setRestorePassphrase("");
    setRestoreNotice(null);
  };
  const pickRestoreDestination = async () => {
    try {
      const picked = unwrap(
        await getBridge().dialogs.pickDirectory({
          title: "Escolher destino da restauração",
        }),
      );
      if (picked) setRestoreDestination(picked);
    } catch (cause) {
      setRestoreNotice(friendlyBridgeError(cause));
    }
  };
  const confirmRestore = async () => {
    if (!restoreRecord || !restoreDestination) return;
    if (restoreRecord.encrypted && restorePassphrase.length < 8) {
      setRestoreNotice("Informe a frase-senha do backup.");
      return;
    }
    setRestoreBusy(true);
    setRestoreNotice(null);
    const result = await restore({
      backupId: restoreRecord.id,
      destinationPath: restoreDestination,
      ...(restoreRecord.encrypted ? { passphrase: restorePassphrase } : {}),
      overwrite: false,
    });
    setRestoreBusy(false);
    if (result) {
      setRestoreNotice(
        `${result.filesRestored} arquivo(s) restaurado(s), ${result.filesSkipped} ignorado(s). ${result.verified ? "Hashes verificados." : "Atenção: houve falha de verificação."}`,
      );
      setNotice(
        result.filesRestored > 0
          ? "Restauração de backup concluída."
          : "Concluído sem restaurar arquivos. Veja o aviso da restauração.",
      );
    } else
      setRestoreNotice("A restauração não foi concluída. Veja o erro acima.");
  };
  (0, import_react.useEffect)(() => {
    const status = data.job?.status ?? null;
    if (!status) {
      lastJobStatus.current = null;
      return;
    }
    if (lastJobStatus.current === status) return;
    lastJobStatus.current = status;
    if (status === "succeeded") {
      mascot.react("backup-success");
      mascot.recordAchievement("backup-completed");
    } else if (status === "failed") mascot.react("backup-error");
  }, [data.job?.status, mascot]);
  const percent = jobPercent(data.job);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-8",
    "data-testid": "backup-page",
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
                children: "Cópia verificável",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Backup",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Copia arquivos, saves e configurações escolhidas, com SHA-256 e opção de criptografia AES-256-GCM. Sem a frase-senha não há recuperação.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "warning",
            className: "w-fit normal-case tracking-normal",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {
                className: "h-3 w-3",
              }),
              " nada para a nuvem",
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
                onClick: clearErrors,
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
                    className: "h-4 w-4",
                  }),
                  " ",
                  notice,
                ],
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
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-2 sm:grid-cols-2 xl:grid-cols-4",
        children:
          data.presets.length === 0
            ? Array.from({ length: 4 }, (_, index) =>
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  Skeleton,
                  { className: "h-20 w-full" },
                  index,
                ),
              )
            : data.presets.map((preset) =>
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "button",
                  {
                    type: "button",
                    "data-testid": `backup-preset-${preset.id}`,
                    "aria-pressed": presetId === preset.id,
                    onClick: () => applyPreset(preset.id),
                    className: cn(
                      "rounded-token border p-3 text-left transition-colors",
                      presetId === preset.id
                        ? "border-primary/60 bg-primary/10"
                        : "border-border/60 bg-elevated/25 hover:border-primary/30",
                    ),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[11px] font-semibold text-text",
                        children: BACKUP_PRESET_LABELS[preset.id].name,
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-1 text-[10px] leading-relaxed text-muted",
                        children: BACKUP_PRESET_LABELS[preset.id].description,
                      }),
                    ],
                  },
                  preset.id,
                ),
              ),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "text-[9px] leading-relaxed text-muted",
        children:
          "Presets ajustam opções e categorias, mas nunca adicionam pastas pessoais sozinhos. Use os botões abaixo para escolher o que copiar.",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-7",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
                    className: "h-4 w-4 text-primary",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "O que copiar",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-3 p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex flex-wrap gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "secondary",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          FolderPlus,
                          { className: "h-3.5 w-3.5" },
                        ),
                        onClick: () => void pickFolder(),
                        "data-testid": "backup-add-folder",
                        children: "Adicionar pasta",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "ghost",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          FilePlus2,
                          { className: "h-3.5 w-3.5" },
                        ),
                        onClick: () => void pickFiles(),
                        "data-testid": "backup-add-files",
                        children: "Adicionar arquivos",
                      }),
                    ],
                  }),
                  includePaths.length === 0
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "rounded-token-sm border border-dashed border-border/60 px-3 py-3 text-[10px] text-muted",
                        children:
                          "Nenhuma pasta ou arquivo incluído. Você também pode usar apenas saves/configurações.",
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "max-h-40 space-y-1 overflow-y-auto",
                        children: includePaths.map((path) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "div",
                            {
                              className:
                                "flex items-center gap-2 rounded-token-sm border border-border/50 bg-elevated/25 px-2 py-1.5",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "min-w-0 flex-1 truncate font-mono text-[9px] text-text",
                                    title: path,
                                    children: path,
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "button",
                                  {
                                    type: "button",
                                    "aria-label": "Remover caminho",
                                    onClick: () => {
                                      setIncludePaths((current) =>
                                        current.filter((item) => item !== path),
                                      );
                                      setPreview(null);
                                      setPreviewSignature(null);
                                    },
                                    className: "text-muted hover:text-danger",
                                    children: /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsx)(X, {
                                      className: "h-3 w-3",
                                    }),
                                  },
                                ),
                              ],
                            },
                            path,
                          ),
                        ),
                      }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "border-t border-border/50 pt-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[11px] font-medium text-text",
                        children: "Configurações do Windows",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-0.5 text-[9px] text-muted",
                        children:
                          "Somente categorias com coleta segura nesta fase. Wallpaper, tema, Wi-Fi e inicialização ficam para uma próxima etapa.",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "mt-2 space-y-1",
                        children: SUPPORTED_SETTINGS.map((item) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className:
                                "flex items-start gap-2 rounded-token-sm border border-border/50 bg-elevated/20 px-2.5 py-1.5",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "input",
                                  {
                                    type: "checkbox",
                                    checked: settingsCategories.includes(
                                      item.id,
                                    ),
                                    onChange: () => toggleCategory(item.id),
                                    className:
                                      "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[10px] font-medium text-text",
                                        children: item.label,
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[9px] text-muted",
                                        children: item.description,
                                      }),
                                    ],
                                  },
                                ),
                              ],
                            },
                            item.id,
                          ),
                        ),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "border-t border-border/50 pt-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className:
                          "flex items-center gap-2 text-[11px] font-medium text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "checkbox",
                            checked: includeSaves,
                            onChange: (event) => {
                              setIncludeSaves(event.target.checked);
                              setPreview(null);
                              setPreviewSignature(null);
                            },
                            className: "accent-[rgb(var(--pf-primary-rgb))]",
                          }),
                          "Incluir saves dos jogos selecionados",
                        ],
                      }),
                      games.length === 0
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "mt-1 text-[9px] text-muted",
                            children: [
                              "Nenhum jogo na biblioteca.",
                              " ",
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "button",
                                {
                                  type: "button",
                                  className: "text-primary",
                                  onClick: () => onNavigate("games"),
                                  children: "Abrir Jogos e saves",
                                },
                              ),
                            ],
                          })
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            import_jsx_runtime.Fragment,
                            {
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "div",
                                  {
                                    className:
                                      "mt-2 max-h-40 space-y-1 overflow-y-auto",
                                    children: games.map((game) =>
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)(
                                        "label",
                                        {
                                          className:
                                            "flex items-center gap-2 rounded-token-sm border border-border/50 bg-elevated/20 px-2.5 py-1",
                                          children: [
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("input", {
                                              type: "checkbox",
                                              checked: selectedGameIds.includes(
                                                game.id,
                                              ),
                                              onChange: () =>
                                                toggleGame(game.id),
                                              className:
                                                "accent-[rgb(var(--pf-primary-rgb))]",
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("span", {
                                              className:
                                                "min-w-0 flex-1 truncate text-[10px] text-text",
                                              children: game.name,
                                            }),
                                            /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)("span", {
                                              className:
                                                "font-mono text-[8px] text-muted",
                                              children:
                                                GAME_LAUNCHER_LABELS[
                                                  game.launcher
                                                ],
                                            }),
                                          ],
                                        },
                                        game.id,
                                      ),
                                    ),
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className: "mt-2 flex items-center gap-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Button, {
                                        variant: "ghost",
                                        size: "sm",
                                        loading: savesBusy,
                                        disabled: selectedGameIds.length === 0,
                                        onClick: () => void detectSaves(),
                                        children: "Detectar saves",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("span", {
                                        className: "text-[9px] text-muted",
                                        children: [
                                          detectedSaves.reduce(
                                            (total, save) =>
                                              total +
                                              save.locations.filter(
                                                (item) => item.exists,
                                              ).length,
                                            0,
                                          ),
                                          " ",
                                          "pasta(s) encontrada(s)",
                                        ],
                                      }),
                                    ],
                                  },
                                ),
                              ],
                            },
                          ),
                    ],
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
                    className: "h-4 w-4 text-primary",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Destino e opções",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-3 p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[10px] font-medium text-text",
                        children: "Pasta de destino",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "mt-1 flex items-center gap-2",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className:
                              "min-w-0 flex-1 truncate rounded-token-sm border border-border/60 bg-elevated/25 px-2 py-2 font-mono text-[9px] text-text",
                            children: destination ?? "nenhuma pasta escolhida",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "secondary",
                            size: "sm",
                            onClick: () => void pickDestination(),
                            "data-testid": "backup-destination",
                            children: "Escolher",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className: "mt-1 text-[9px] text-muted",
                        children: [
                          "O PostFormat cria a subpasta ",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "font-mono",
                            children: "PostFormat",
                          }),
                          " sem apagar nada existente.",
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "grid gap-2 sm:grid-cols-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className:
                          "flex items-center gap-2 text-[10px] text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "checkbox",
                            checked: options.incremental,
                            onChange: (event) => {
                              setOptions({
                                ...options,
                                incremental: event.target.checked,
                              });
                              setPreview(null);
                              setPreviewSignature(null);
                            },
                            className: "accent-[rgb(var(--pf-primary-rgb))]",
                          }),
                          "Incremental",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className:
                          "flex items-center gap-2 text-[10px] text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "checkbox",
                            checked: options.preserveTimestamps,
                            onChange: (event) => {
                              setOptions({
                                ...options,
                                preserveTimestamps: event.target.checked,
                              });
                              setPreview(null);
                              setPreviewSignature(null);
                            },
                            className: "accent-[rgb(var(--pf-primary-rgb))]",
                          }),
                          "Preservar datas",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "block text-[10px] text-text",
                        children: [
                          "Verificação",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "select",
                            {
                              value: options.verify,
                              onChange: (event) => {
                                setOptions({
                                  ...options,
                                  verify: event.target.value,
                                });
                                setPreview(null);
                                setPreviewSignature(null);
                              },
                              className:
                                "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: "none",
                                    children: "Nenhuma",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: "sample",
                                    children: "Amostra",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: "full",
                                    children: "Completa",
                                  },
                                ),
                              ],
                            },
                          ),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "block text-[10px] text-text",
                        children: [
                          "Cópia simultânea",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "select",
                            {
                              value: options.maxConcurrency,
                              onChange: (event) => {
                                setOptions({
                                  ...options,
                                  maxConcurrency: Number(event.target.value),
                                });
                                setPreview(null);
                                setPreviewSignature(null);
                              },
                              className:
                                "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                              children: [1, 2, 3, 4].map((value) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value,
                                    children: value,
                                  },
                                  value,
                                ),
                              ),
                            },
                          ),
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "border-t border-border/50 pt-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className:
                          "flex items-start gap-2 text-[11px] text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "checkbox",
                            checked: encryptionEnabled,
                            onChange: (event) =>
                              setEncryptionEnabled(event.target.checked),
                            className:
                              "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "span",
                                {
                                  className: "font-medium",
                                  children: "Criptografar backup",
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "span",
                                {
                                  className:
                                    "mt-0.5 block text-[9px] leading-relaxed text-muted",
                                  children:
                                    "AES-256-GCM. Sem a frase-senha não há recuperação. A senha não é salva. Backups criptografados são cópias completas, sem incremental. O manifesto local mantém nomes e caminhos para permitir a restauração.",
                                },
                              ),
                            ],
                          }),
                        ],
                      }),
                      encryptionEnabled
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                            className: "mt-2 space-y-1.5",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "input",
                                {
                                  type: "password",
                                  value: passphrase,
                                  onChange: (event) =>
                                    setPassphrase(event.target.value),
                                  placeholder:
                                    "Frase-senha (mín. 8 caracteres)",
                                  className:
                                    "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "input",
                                {
                                  type: "password",
                                  value: confirmPassphrase,
                                  onChange: (event) =>
                                    setConfirmPassphrase(event.target.value),
                                  placeholder: "Confirmar frase-senha",
                                  className:
                                    "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                                },
                              ),
                              passphrase &&
                              confirmPassphrase &&
                              passphrase !== confirmPassphrase
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className: "text-[9px] text-danger",
                                      children: "As frases não coincidem.",
                                    },
                                  )
                                : null,
                            ],
                          })
                        : null,
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "primary",
                    size: "sm",
                    className: "w-full",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
                      className: "h-3.5 w-3.5",
                    }),
                    loading: previewBusy,
                    disabled: !previewRequest || !hasSources,
                    onClick: () => void runPreview(),
                    "data-testid": "backup-preview",
                    children: "Pré-visualizar backup",
                  }),
                  preview
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: cn(
                          "rounded-token-sm border px-3 py-2 text-[10px] leading-relaxed",
                          previewCurrent
                            ? "border-border/60 bg-elevated/25"
                            : "border-warning/30 bg-warning/10 text-warning",
                        ),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "font-medium text-text",
                            children: [
                              preview.filesCount,
                              " arquivo(s) · ",
                              formatBytes(preview.totalBytes),
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "mt-0.5 text-muted",
                            children: [
                              "Livre no destino:",
                              " ",
                              preview.destinationFreeBytes === null
                                ? "desconhecido"
                                : formatBytes(preview.destinationFreeBytes),
                              preview.spaceSufficient === false
                                ? " · espaço insuficiente"
                                : "",
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "mt-0.5 text-muted",
                            children: [
                              preview.longPathCount,
                              " caminho(s) longo(s) · ",
                              preview.skippedCount,
                              " ignorado(s)",
                            ],
                          }),
                          preview.warnings.map((warning) =>
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "p",
                              {
                                className: "mt-1 text-warning",
                                children: ["· ", backupWarningText(warning)],
                              },
                              warning,
                            ),
                          ),
                          preview.blockedFiles.length > 0
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "div",
                                {
                                  className: "mt-1 max-h-24 overflow-y-auto",
                                  children: preview.blockedFiles
                                    .slice(0, 20)
                                    .map((file) =>
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)(
                                        "p",
                                        {
                                          className:
                                            "truncate font-mono text-[8px] text-muted",
                                          title: file.path,
                                          children: [
                                            file.path,
                                            " — ",
                                            backupBlockedReasonText(
                                              file.reasonKey,
                                            ),
                                          ],
                                        },
                                        file.path,
                                      ),
                                    ),
                                },
                              )
                            : null,
                          !previewCurrent
                            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                                className: "mt-1 text-[9px]",
                                children:
                                  "A configuração mudou. Gere uma nova prévia antes de iniciar.",
                              })
                            : null,
                        ],
                      })
                    : null,
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "secondary",
                    size: "sm",
                    className: "w-full",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {
                      className: "h-3.5 w-3.5",
                    }),
                    disabled:
                      !previewCurrent ||
                      preview?.spaceSufficient === false ||
                      !passphraseValid,
                    onClick: () => setConfirmOpen(true),
                    "data-testid": "backup-start",
                    children: "Iniciar backup",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      data.job
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            "data-testid": "backup-job",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex flex-wrap items-center gap-2 px-4 py-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                    className: "h-4 w-4 text-primary",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[11px] font-semibold text-text",
                    children: "Backup em andamento",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: "info",
                    className: "normal-case tracking-normal",
                    children: data.job.status,
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                    className: "ml-auto font-mono text-[9px] text-muted",
                    children: [percent, "%"],
                  }),
                  data.job.status === "running" || data.job.status === "queued"
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "ghost",
                        size: "sm",
                        onClick: () => void cancel(),
                        children: "Cancelar",
                      })
                    : null,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "px-4 pb-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "h-1.5 overflow-hidden rounded-full bg-elevated",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "div",
                      {
                        className:
                          "h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-500",
                        style: { width: `${percent}%` },
                      },
                    ),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className: "mt-1.5 font-mono text-[9px] text-muted",
                    children: [
                      data.job.copiedFiles,
                      "/",
                      data.job.totalFiles,
                      " arquivos ·",
                      " ",
                      formatBytes(data.job.copiedBytes),
                      " de ",
                      formatBytes(data.job.totalBytes),
                      " ·",
                      " ",
                      data.job.skippedFiles,
                      " ignorados",
                    ],
                  }),
                  data.job.error
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className: "mt-1 text-[9px] text-danger",
                        children: [
                          "O backup falhou: ",
                          data.job.error.messageKey,
                          ".",
                        ],
                      })
                    : null,
                ],
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        "data-testid": "backup-history",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center gap-2 border-b border-border/60 px-4 py-3",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Histórico de backups",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                className: "ml-auto",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
                  className: "h-3.5 w-3.5",
                }),
                onClick: () => void refreshHistory(),
                children: "Atualizar",
              }),
            ],
          }),
          data.loading
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "space-y-2 p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                    className: "h-3 w-full",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                    className: "h-3 w-2/3",
                  }),
                ],
              })
            : data.history.length === 0
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "p-5",
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    EmptyState,
                    {
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        Archive,
                        { className: "h-5 w-5" },
                      ),
                      title: "Nenhum backup registrado",
                      description:
                        "O histórico guarda apenas operações feitas pelo PostFormat. Nada é enviado para a nuvem.",
                    },
                  ),
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "divide-y divide-border/50",
                  children: data.history.map((record) =>
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "div",
                      {
                        className:
                          "flex flex-wrap items-center gap-2 px-4 py-3",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: cn(
                              "grid h-8 w-8 shrink-0 place-items-center rounded-token-sm border",
                              record.status === "succeeded"
                                ? "border-success/30 bg-success/10 text-success"
                                : record.status === "failed"
                                  ? "border-danger/30 bg-danger/10 text-danger"
                                  : "border-warning/30 bg-warning/10 text-warning",
                            ),
                            children:
                              record.status === "succeeded"
                                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    CircleCheck,
                                    { className: "h-4 w-4" },
                                  )
                                : record.status === "failed"
                                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      CircleX,
                                      { className: "h-4 w-4" },
                                    )
                                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      Undo2,
                                      { className: "h-4 w-4" },
                                    ),
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                            className: "min-w-0 flex-1",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "p",
                                {
                                  className:
                                    "text-[10px] font-medium text-text",
                                  children: [
                                    formatDateTime(record.finishedAt),
                                    " · ",
                                    formatNumber(record.filesCount),
                                    " arquivos · ",
                                    formatBytes(record.totalBytes),
                                  ],
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "p",
                                {
                                  className:
                                    "mt-0.5 truncate text-[9px] text-muted",
                                  title: record.destinationPath,
                                  children: [
                                    record.destinationPath,
                                    record.encrypted ? " · criptografado" : "",
                                  ],
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                                className:
                                  "mt-0.5 font-mono text-[9px] text-muted",
                                children:
                                  BACKUP_VERIFICATION_LABELS[
                                    record.verification
                                  ] ?? record.verification,
                              }),
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "ghost",
                            size: "sm",
                            loading: data.verifyingId === record.id,
                            onClick: () => void handleVerify(record, "sample"),
                            "data-testid": `backup-verify-${record.id}`,
                            children: "Amostra",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "ghost",
                            size: "sm",
                            disabled: data.verifyingId !== null,
                            onClick: () => void handleVerify(record, "full"),
                            "data-testid": `backup-verify-full-${record.id}`,
                            children: "Completa",
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                            variant: "secondary",
                            size: "sm",
                            onClick: () => openRestore(record),
                            children: "Restaurar",
                          }),
                        ],
                      },
                      record.id,
                    ),
                  ),
                }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: confirmOpen,
        title: "Iniciar backup agora?",
        description:
          "Os arquivos serão copiados para a pasta escolhida. Nada é apagado do PC.",
        confirmLabel: "Iniciar backup",
        danger: true,
        loading: data.starting,
        acknowledgement: encryptionEnabled
          ? "Entendo que, sem a frase-senha, não há recuperação deste backup."
          : "Entendo que este backup copia dados pessoais para o destino escolhido.",
        onCancel: () => setConfirmOpen(false),
        onConfirm: () => void handleStart(),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-1 text-[10px] leading-relaxed text-muted",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              className: "text-text",
              children: [
                preview?.filesCount ?? 0,
                " arquivo(s) · ",
                formatBytes(preview?.totalBytes ?? 0),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              children: [
                "Destino: ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "font-mono text-text",
                  children: destination,
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              children: encryptionEnabled
                ? "Criptografia AES-256-GCM ativada."
                : "Sem criptografia.",
            }),
          ],
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
        open: restoreRecord !== null,
        onClose: () => setRestoreRecord(null),
        title: "Restaurar backup",
        description:
          "Os arquivos serão copiados para uma pasta nova. Nada existente é apagado.",
        size: "sm",
        testId: "backup-restore-dialog",
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          import_jsx_runtime.Fragment,
          {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => setRestoreRecord(null),
                children: "Cancelar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "primary",
                size: "sm",
                loading: restoreBusy,
                disabled: !restoreDestination,
                onClick: () => void confirmRestore(),
                children: "Restaurar",
              }),
            ],
          },
        ),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-3",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              className: "text-[10px] text-muted",
              children: [
                "Backup de ",
                restoreRecord ? formatDateTime(restoreRecord.finishedAt) : "—",
                " ·",
                " ",
                restoreRecord?.encrypted ? "criptografado" : "sem criptografia",
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex items-center gap-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className:
                    "min-w-0 flex-1 truncate rounded-token-sm border border-border/60 bg-elevated/25 px-2 py-2 font-mono text-[9px] text-text",
                  children: restoreDestination ?? "escolha uma pasta",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                  variant: "secondary",
                  size: "sm",
                  onClick: () => void pickRestoreDestination(),
                  children: "Escolher",
                }),
              ],
            }),
            restoreRecord?.encrypted
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                  type: "password",
                  value: restorePassphrase,
                  onChange: (event) => setRestorePassphrase(event.target.value),
                  placeholder: "Frase-senha do backup",
                  className:
                    "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px] text-text outline-none",
                })
              : null,
            restoreNotice
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className:
                    "rounded-token-sm border border-border/60 bg-elevated/25 px-2 py-1.5 text-[9px] text-muted",
                  children: restoreNotice,
                })
              : null,
          ],
        }),
      }),
    ],
  });
}
// src/shared/mascot.ts
/**
 * MASCOTE "FAÍSCA" — personagem original do PostFormat.
 * A personalização é cosmética; nenhuma configuração do mascote altera o PC.
 */
var MascotStateSchema = _enum([
  "neutral",
  "thinking",
  "working",
  "happy",
  "celebrating",
  "worried",
  "sleeping",
]);
var MascotToneSchema = _enum(["serious", "fun", "short"]);
var MascotPositionSchema = _enum([
  "bottom-right",
  "bottom-left",
  "top-right",
  "top-left",
]);
var MascotAccessoryIdSchema = _enum([
  "hat",
  "glasses",
  "cape",
  "headphones",
  "crown",
  "scarf",
  "halo",
  "visor",
]);
object({
  customization: object({
    name: createUserTextSchema(24).prefault("Faísca"),
    color: HexColorSchema.prefault("#8B5CF6"),
    equippedAccessories: array(MascotAccessoryIdSchema).max(3).prefault([]),
    tone: MascotToneSchema.prefault("fun"),
    visible: boolean().prefault(true),
    minimized: boolean().prefault(false),
    position: MascotPositionSchema.prefault("bottom-right"),
    tipsEnabled: boolean().prefault(true),
  }).prefault({}),
  unlockedAccessoryIds: array(MascotAccessoryIdSchema).max(32).prefault([]),
  seenTipIds: array(StableIdSchema).max(400).prefault([]),
});
object({
  id: MascotAccessoryIdSchema,
  name: LocalizedTextSchema,
  description: LocalizedTextSchema,
  /** Conquista que libera o cosmético; nunca afeta o sistema. */
  unlockAchievementId: StableIdSchema.optional(),
}).strict();
_enum([
  "app-open",
  "onboarding",
  "thinking",
  "tweak-applying",
  "tweak-success",
  "tweak-error",
  "backup-started",
  "backup-success",
  "backup-error",
  "drift-detected",
  "health-alert",
  "achievement-unlocked",
  "idle",
  "game-boost-started",
  "game-boost-ended",
]);
object({
  state: MascotStateSchema,
  messageKey: I18nKeySchema,
  params: record(
    string(),
    union([string().max(200), number$1(), boolean()]),
  ).prefault({}),
  durationMs: number$1().int().min(900).max(3e4).prefault(4500),
}).strict();
var MascotTipActionSchema = _enum([
  "none",
  "open-health",
  "open-optimize",
  "open-drift",
  "open-backup",
  "open-customize",
]);
object({
  id: StableIdSchema,
  state: MascotStateSchema,
  messageKey: I18nKeySchema,
  params: record(
    string(),
    union([string().max(200), number$1(), boolean()]),
  ).prefault({}),
  priority: number$1().int().min(0).max(100).prefault(50),
  action: MascotTipActionSchema.prefault("none"),
}).strict();
// src/shared/achievements.ts
/**
 * Conquistas e níveis são 100% cosméticos. Nunca alteram o Windows.
 */
var AchievementIconSchema = _enum([
  "rocket",
  "shield",
  "gauge",
  "wifi",
  "heart",
  "palette",
  "trophy",
  "star",
  "gamepad",
  "backup",
  "sparkles",
  "clock",
]);
var AchievementDefinitionSchema = object({
  id: StableIdSchema,
  name: LocalizedTextSchema,
  description: LocalizedTextSchema,
  xp: number$1().int().min(0).max(1e3),
  icon: AchievementIconSchema,
  secret: boolean().prefault(false),
  cosmeticAccessoryId: MascotAccessoryIdSchema.optional(),
}).strict();
var AchievementUnlockSchema = object({
  achievementId: StableIdSchema,
  unlockedAt: IsoDateTimeSchema,
  seen: boolean().prefault(false),
}).strict();
var AchievementProgressSchema = object({
  schemaVersion: literal(1).prefault(1),
  xp: number$1().int().nonnegative().prefault(0),
  level: number$1().int().min(1).max(999).prefault(1),
  unlocked: array(AchievementUnlockSchema).max(500).prefault([]),
});
var AchievementWithProgressSchema = object({
  definition: AchievementDefinitionSchema,
  progress: AchievementUnlockSchema.nullable(),
}).strict();
_enum([
  "app-open",
  "onboarding-completed",
  "health-viewed",
  "tweak-applied",
  "tweak-reverted",
  "backup-completed",
  "cleanup-completed",
  "duplicates-recycled",
  "game-session-started",
  "latency-tested",
  "vault-created",
  "theme-changed",
  "automation-rule-created",
  "maintenance-run",
  "uninstall-completed",
  "catalog-viewed",
]);
object({
  progress: AchievementProgressSchema,
  newlyUnlocked: array(AchievementWithProgressSchema).max(20),
}).strict();
/** Níveis são apenas um selo visual; a fórmula fica no serviço. */
function levelForXp(xp) {
  return Math.max(
    1,
    Math.min(999, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1),
  );
}
