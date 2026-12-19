// src/renderer/src/pages/RestorePage.tsx
var GUIDE_TEXTS = {
  "restore.guide.download":
    "Baixe a ferramenta oficial na página da Microsoft.",
  "restore.guide.usb":
    "Escolha “Criar mídia removível” e selecione o pendrive correto.",
  "restore.guide.warning": "A ferramenta apaga todo o pendrive escolhido.",
  "restore.guide.boot":
    "Reinicie pelo pendrive e siga o instalador do Windows.",
  "restore.guide.eraseWarning":
    "Confirme duas vezes o disco e o pendrive. O PostFormat não formata nada por você.",
};
var TIMEZONES = [
  {
    value: "E. South America Standard Time",
    label: "Brasília (São Paulo)",
  },
  {
    value: "SA Eastern Standard Time",
    label: "Cayenne / Belém",
  },
  {
    value: "Atlantic Standard Time",
    label: "Manaus",
  },
  {
    value: "Eastern Standard Time",
    label: "EUA Oriental",
  },
  {
    value: "Central Standard Time",
    label: "EUA Central",
  },
  {
    value: "Mountain Standard Time",
    label: "EUA Montanha",
  },
  {
    value: "Pacific Standard Time",
    label: "EUA Pacífico",
  },
  {
    value: "GMT Standard Time",
    label: "Londres",
  },
  {
    value: "W. Europe Standard Time",
    label: "Europa Central",
  },
  {
    value: "UTC",
    label: "UTC",
  },
];
var LANGUAGES = [
  {
    value: "pt-BR",
    label: "Português (Brasil)",
  },
  {
    value: "en-US",
    label: "Inglês (EUA)",
  },
  {
    value: "en-GB",
    label: "Inglês (Reino Unido)",
  },
  {
    value: "es-ES",
    label: "Espanhol (Espanha)",
  },
];
var KEYBOARDS = [
  {
    value: "br-abnt2",
    label: "ABNT2 (Brasil)",
  },
  {
    value: "us",
    label: "EUA",
  },
  {
    value: "us-international",
    label: "EUA Internacional",
  },
  {
    value: "es",
    label: "Espanhol",
  },
];
function stepStatusTone(status) {
  switch (status) {
    case "done":
      return "success";
    case "skipped":
      return "neutral";
    case "failed":
      return "danger";
    case "running":
      return "info";
    default:
      return "neutral";
  }
}
function RestorePage({ onNavigate }) {
  const [tab, setTab] = (0, import_react.useState)("checklist");
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const [readiness, setReadiness] = (0, import_react.useState)(null);
  const [guide, setGuide] = (0, import_react.useState)(null);
  const [wizard, setWizard] = (0, import_react.useState)(null);
  const [packages, setPackages] = (0, import_react.useState)([]);
  const [peripherals, setPeripherals] = (0, import_react.useState)([]);
  const [backups, setBackups] = (0, import_react.useState)([]);
  const [games, setGames] = (0, import_react.useState)([]);
  const [selectedProgramIds, setSelectedProgramIds] = (0,
  import_react.useState)([]);
  const [selectedPeripheralIds, setSelectedPeripheralIds] = (0,
  import_react.useState)([]);
  const [openOfficialPages, setOpenOfficialPages] = (0, import_react.useState)(
    false,
  );
  const [selectedBackupIds, setSelectedBackupIds] = (0, import_react.useState)(
    [],
  );
  const [selectedSaveGameIds, setSelectedSaveGameIds] = (0,
  import_react.useState)([]);
  const [backupPassphrase, setBackupPassphrase] = (0, import_react.useState)(
    "",
  );
  const [pendingStep, setPendingStep] = (0, import_react.useState)(null);
  const [stepResult, setStepResult] = (0, import_react.useState)(null);
  const [resetOpen, setResetOpen] = (0, import_react.useState)(false);
  const [unattend, setUnattend] = (0, import_react.useState)({
    language: "pt-BR",
    keyboardLayout: "br-abnt2",
    timeZone: "E. South America Standard Time",
    computerName: "",
    localAccountName: "",
    localAccountPassword: "",
    acceptDiskEraseWarning: true,
  });
  const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
  const [acceptedErase, setAcceptedErase] = (0, import_react.useState)(false);
  const [generated, setGenerated] = (0, import_react.useState)(null);
  const [unattendBusy, setUnattendBusy] = (0, import_react.useState)(false);
  const [unattendError, setUnattendError] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const bridge = getBridge();
        const [
          checklistResult,
          guideResult,
          wizardResult,
          catalogResult,
          peripheralsResult,
          backupsResult,
          gamesResult,
        ] = await Promise.allSettled([
          bridge.checklist.get(),
          bridge.restore.getGuide(),
          bridge.restore.getState(),
          bridge.winget.getCatalog(),
          bridge.peripherals.list(),
          bridge.backup.getHistory(),
          bridge.games.getLibrary(),
        ]);
        if (!active) return;
        if (checklistResult.status === "fulfilled")
          setReadiness(unwrap(checklistResult.value));
        if (guideResult.status === "fulfilled")
          setGuide(unwrap(guideResult.value));
        if (wizardResult.status === "fulfilled")
          setWizard(unwrap(wizardResult.value));
        if (catalogResult.status === "fulfilled")
          setPackages(unwrap(catalogResult.value).packages);
        if (peripheralsResult.status === "fulfilled")
          setPeripherals(unwrap(peripheralsResult.value));
        if (backupsResult.status === "fulfilled")
          setBackups(unwrap(backupsResult.value));
        if (gamesResult.status === "fulfilled")
          setGames(unwrap(gamesResult.value));
      } catch (cause) {
        if (active) setError(friendlyBridgeError(cause));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  const updateChecklist = async (patch) => {
    if (!readiness) return;
    setBusy(true);
    setError(null);
    try {
      const next = unwrap(
        await getBridge().checklist.update({
          ...readiness.checklist,
          ...patch,
        }),
      );
      setReadiness(next);
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const openGuide = async () => {
    if (!guide) return;
    if (!(await getBridge().app.openExternal(guide.officialUrl)).ok)
      setError("Não foi possível abrir a página oficial da Microsoft.");
  };
  const generateUnattend = async () => {
    setUnattendError(null);
    if (unattend.localAccountPassword.length < 8) {
      setUnattendError("A senha local deve ter ao menos 8 caracteres.");
      return;
    }
    if (unattend.localAccountPassword !== confirmPassword) {
      setUnattendError("As senhas não coincidem.");
      return;
    }
    if (!acceptedErase) {
      setUnattendError(
        "Confirme o aviso de que a instalação apaga o disco escolhido.",
      );
      return;
    }
    setUnattendBusy(true);
    try {
      const result = unwrap(
        await getBridge().restore.generateUnattend({
          ...unattend,
          acceptDiskEraseWarning: true,
        }),
      );
      setGenerated(result);
      setNotice(
        "Arquivo de resposta gerado. Trate-o como segredo: ele contém a senha local.",
      );
    } catch (cause) {
      setUnattendError(friendlyBridgeError(cause));
    } finally {
      setUnattendBusy(false);
    }
  };
  const startWizard = async () => {
    setBusy(true);
    setError(null);
    try {
      const state = unwrap(await getBridge().restore.start(LOCAL_PROFILE_ID));
      setWizard(state);
      setTab("wizard");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const executeStep = async (request) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    setStepResult(null);
    try {
      const result = unwrap(await getBridge().restore.runStep(request));
      setStepResult(result);
      const nextState = unwrap(await getBridge().restore.getState());
      setWizard(nextState);
      if (result.status === "failed") setError(restoreText(result.messageKey));
      else setNotice(restoreText(result.messageKey));
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
      setPendingStep(null);
    }
  };
  const skipCurrent = async () => {
    if (!wizard) return;
    setBusy(true);
    setError(null);
    try {
      const next = unwrap(
        await getBridge().restore.skipStep(wizard.currentStep),
      );
      setWizard(next);
      setNotice("Etapa pulada.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const toggleAutomatic = async () => {
    if (!wizard) return;
    try {
      const next = unwrap(
        await getBridge().restore.setAutomatic(!wizard.automaticMode),
      );
      setWizard(next);
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    }
  };
  const resetWizard = async () => {
    setBusy(true);
    try {
      unwrap(await getBridge().restore.reset());
      setWizard(null);
      setStepResult(null);
      setResetOpen(false);
      setNotice("Assistente resetado.");
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusy(false);
    }
  };
  const toggle = (id, setter) => {
    setter((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };
  const buildStepRequest = () => {
    if (!wizard) return null;
    switch (wizard.currentStep) {
      case "welcome":
        return {
          step: "welcome",
          skipped: false,
        };
      case "windows-update":
        return {
          step: "windows-update",
          checkWindowsUpdate: true,
          ensureWinget: true,
        };
      case "programs":
        return {
          step: "programs",
          packageIds: [...selectedProgramIds],
        };
      case "drivers":
        return {
          step: "drivers",
          peripheralIds: [...selectedPeripheralIds],
          openOfficialPages,
        };
      case "files":
        return {
          step: "files",
          backupIds: [...selectedBackupIds],
          saveGameIds: [...selectedSaveGameIds],
          ...(backupPassphrase ? { backupPassphrase } : {}),
        };
      case "appearance":
        return {
          step: "appearance",
          applyAppearance: true,
          applyTweakIds: [],
        };
      case "summary":
        return {
          step: "summary",
          generateReport: true,
        };
    }
  };
  const currentRequest = buildStepRequest();
  const requiresConfirm =
    wizard?.currentStep === "programs" ||
    wizard?.currentStep === "drivers" ||
    wizard?.currentStep === "files";
  const requestRun = () => {
    if (!currentRequest) return;
    if (requiresConfirm) setPendingStep(currentRequest);
    else executeStep(currentRequest);
  };
  const stepHasSelection = !wizard
    ? true
    : wizard.currentStep === "programs"
      ? selectedProgramIds.length > 0
      : wizard.currentStep === "drivers"
        ? selectedPeripheralIds.length > 0
        : true;
  const selectedEncryptedBackup = (0, import_react.useMemo)(
    () =>
      backups.some(
        (backup) => selectedBackupIds.includes(backup.id) && backup.encrypted,
      ),
    [backups, selectedBackupIds],
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-8",
    "data-testid": "restore-page",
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
                children: "Pós-formatação",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Restauração",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Checklist, guia de pendrive oficial, gerador de autounattend e assistente em sete passos. Nada é formatado pelo PostFormat.",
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
              " passos explícitos",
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
        className:
          "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/50 p-1",
        children: [
          [
            "checklist",
            "Checklist",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
              className: "h-3.5 w-3.5",
            }),
          ],
          [
            "media",
            "Pendrive e autounattend",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, {
              className: "h-3.5 w-3.5",
            }),
          ],
          [
            "wizard",
            "Assistente",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
              className: "h-3.5 w-3.5",
            }),
          ],
        ].map(([id, label, icon]) =>
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              "data-testid": `restore-tab-${id}`,
              "aria-pressed": tab === id,
              onClick: () => setTab(id),
              className: cn(
                "flex items-center gap-1.5 rounded-token-sm px-3 py-1.5 text-[10px] font-medium transition-colors",
                tab === id
                  ? "bg-primary/15 text-text ring-1 ring-primary/30"
                  : "text-muted hover:bg-elevated/50 hover:text-text",
              ),
              children: [icon, label],
            },
            id,
          ),
        ),
      }),
      tab === "checklist"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "grid gap-4 lg:grid-cols-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "lg:col-span-8",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
                        className: "h-4 w-4 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Antes de formatar",
                      }),
                      readiness
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                            tone: readiness.ready ? "success" : "warning",
                            className: "ml-auto normal-case tracking-normal",
                            children: readiness.ready
                              ? "pronto"
                              : `${readiness.missingItemKeys.length} pendência(s)`,
                          })
                        : null,
                    ],
                  }),
                  loading || !readiness
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "space-y-2 p-4",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-8 w-full" },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-8 w-full" },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-8 w-full" },
                          ),
                        ],
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "divide-y divide-border/50",
                        children: CHECKLIST_ITEMS.map((item) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "label",
                            {
                              className:
                                "flex cursor-pointer items-start gap-3 px-4 py-3",
                              "data-testid": `checklist-item-${item.key}`,
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "input",
                                  {
                                    type: "checkbox",
                                    checked: readiness.checklist[item.key],
                                    disabled: busy,
                                    onChange: (event) =>
                                      void updateChecklist({
                                        [item.key]: event.target.checked,
                                      }),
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
                                          "block text-[11px] font-medium text-text",
                                        children: item.label,
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "block text-[10px] leading-relaxed text-muted",
                                        children: item.description,
                                      }),
                                    ],
                                  },
                                ),
                              ],
                            },
                            item.key,
                          ),
                        ),
                      }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "border-t border-border/50 px-4 py-3 text-[9px] leading-relaxed text-muted",
                    children: readiness?.missingItemKeys.length
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          import_jsx_runtime.Fragment,
                          {
                            children: [
                              "Pendente:",
                              " ",
                              readiness.missingItemKeys
                                .map((key) => checklistLabel(key))
                                .join(" · "),
                            ],
                          },
                        )
                      : "Checklist completo. O botão final do assistente ainda exige confirmação.",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "lg:col-span-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck2, {
                        className: "h-4 w-4 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Backup verificado",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "space-y-2 p-4 text-[10px] leading-relaxed text-muted",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        children:
                          "O checklist não verifica arquivos sozinho. Confirme que um backup foi concluído e verificado na página Backup.",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "secondary",
                        size: "sm",
                        className: "w-full",
                        onClick: () => onNavigate("backup"),
                        children: "Abrir Backup",
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        : null,
      tab === "media"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "grid gap-4 lg:grid-cols-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "lg:col-span-5",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
                        className: "h-4 w-4 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Pendrive oficial",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-3 p-4",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[10px] leading-relaxed text-muted",
                        children:
                          "Use a ferramenta oficial da Microsoft. O PostFormat não baixa ISOs de fontes alternativas.",
                      }),
                      guide
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            import_jsx_runtime.Fragment,
                            {
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  Button,
                                  {
                                    variant: "secondary",
                                    size: "sm",
                                    icon: /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsx)(Download, {
                                      className: "h-3.5 w-3.5",
                                    }),
                                    onClick: () => void openGuide(),
                                    "data-testid": "restore-guide-open",
                                    children: "Abrir página oficial",
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "div",
                                  {
                                    className: "space-y-1.5",
                                    children: guide.stepKeys.map((key) =>
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)(
                                        "p",
                                        {
                                          className:
                                            "text-[10px] leading-relaxed text-muted",
                                          children: [
                                            "· ",
                                            GUIDE_TEXTS[key] ?? key,
                                          ],
                                        },
                                        key,
                                      ),
                                    ),
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "div",
                                  {
                                    className:
                                      "rounded-token-sm border border-warning/30 bg-warning/10 px-3 py-2 text-[10px] leading-relaxed text-warning",
                                    children:
                                      GUIDE_TEXTS[guide.warningKey] ??
                                      guide.warningKey,
                                  },
                                ),
                              ],
                            },
                          )
                        : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-20 w-full" },
                          ),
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
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
                        className: "h-4 w-4 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "autounattend.xml simples",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "grid gap-2 p-4 sm:grid-cols-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "text-[10px] text-text",
                        children: [
                          "Idioma",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "select",
                            {
                              value: unattend.language,
                              onChange: (event) =>
                                setUnattend({
                                  ...unattend,
                                  language: event.target.value,
                                }),
                              className:
                                "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                              children: LANGUAGES.map((option) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: option.value,
                                    children: option.label,
                                  },
                                  option.value,
                                ),
                              ),
                            },
                          ),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "text-[10px] text-text",
                        children: [
                          "Teclado",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "select",
                            {
                              value: unattend.keyboardLayout,
                              onChange: (event) =>
                                setUnattend({
                                  ...unattend,
                                  keyboardLayout: event.target.value,
                                }),
                              className:
                                "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                              children: KEYBOARDS.map((option) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: option.value,
                                    children: option.label,
                                  },
                                  option.value,
                                ),
                              ),
                            },
                          ),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "text-[10px] text-text",
                        children: [
                          "Fuso horário",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "select",
                            {
                              value: unattend.timeZone,
                              onChange: (event) =>
                                setUnattend({
                                  ...unattend,
                                  timeZone: event.target.value,
                                }),
                              className:
                                "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                              children: TIMEZONES.map((option) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "option",
                                  {
                                    value: option.value,
                                    children: option.label,
                                  },
                                  option.value,
                                ),
                              ),
                            },
                          ),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "text-[10px] text-text",
                        children: [
                          "Nome do PC",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            value: unattend.computerName,
                            onChange: (event) =>
                              setUnattend({
                                ...unattend,
                                computerName: event.target.value,
                              }),
                            maxLength: 15,
                            placeholder: "DESKTOP-01",
                            className:
                              "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "text-[10px] text-text",
                        children: [
                          "Conta local",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            value: unattend.localAccountName,
                            onChange: (event) =>
                              setUnattend({
                                ...unattend,
                                localAccountName: event.target.value,
                              }),
                            maxLength: 20,
                            placeholder: "SeuNome",
                            className:
                              "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "text-[10px] text-text",
                        children: [
                          "Senha local",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "password",
                            value: unattend.localAccountPassword,
                            onChange: (event) =>
                              setUnattend({
                                ...unattend,
                                localAccountPassword: event.target.value,
                              }),
                            className:
                              "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className: "text-[10px] text-text",
                        children: [
                          "Confirmar senha",
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "password",
                            value: confirmPassword,
                            onChange: (event) =>
                              setConfirmPassword(event.target.value),
                            className:
                              "mt-1 h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                          }),
                        ],
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-1 border-t border-border/50 px-4 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                        className:
                          "flex items-start gap-2 text-[10px] leading-relaxed text-text",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                            type: "checkbox",
                            checked: acceptedErase,
                            onChange: (event) =>
                              setAcceptedErase(event.target.checked),
                            className:
                              "mt-0.5 accent-[rgb(var(--pf-danger-rgb))]",
                          }),
                          "Entendo que a instalação apaga o disco escolhido e que este arquivo contém a senha local em texto.",
                        ],
                      }),
                      unattendError
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className: "text-[9px] text-danger",
                            children: unattendError,
                          })
                        : null,
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "primary",
                        size: "sm",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          FileText,
                          { className: "h-3.5 w-3.5" },
                        ),
                        loading: unattendBusy,
                        "data-testid": "restore-unattend-generate",
                        onClick: () => void generateUnattend(),
                        children: "Gerar autounattend.xml",
                      }),
                      generated
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className:
                              "break-all font-mono text-[9px] text-muted",
                            children: ["Gerado: ", generated.filePath],
                          })
                        : null,
                    ],
                  }),
                ],
              }),
            ],
          })
        : null,
      tab === "wizard"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "grid gap-4 lg:grid-cols-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "lg:col-span-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
                        className: "h-4 w-4 text-primary",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Sete passos",
                      }),
                      wizard
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                            variant: "ghost",
                            size: "sm",
                            className: "ml-auto",
                            onClick: () => void toggleAutomatic(),
                            children: [
                              "automático: ",
                              wizard.automaticMode ? "on" : "off",
                            ],
                          })
                        : null,
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "space-y-1 p-3",
                    children: RESTORE_STEPS.map((step, index) => {
                      const state = wizard?.steps.find(
                        (item) => item.step === step.id,
                      );
                      const current =
                        wizard?.currentStep === step.id && !wizard.completedAt;
                      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "div",
                        {
                          className: cn(
                            "rounded-token-sm border px-2.5 py-2",
                            current
                              ? "border-primary/50 bg-primary/10"
                              : "border-border/50 bg-elevated/20",
                          ),
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "flex items-center gap-2",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "span",
                                    {
                                      className:
                                        "font-mono text-[9px] text-muted",
                                      children: index + 1,
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "span",
                                    {
                                      className:
                                        "text-[10px] font-medium text-text",
                                      children: step.label,
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Badge,
                                    {
                                      tone: stepStatusTone(
                                        state?.status ?? "pending",
                                      ),
                                      className:
                                        "ml-auto normal-case tracking-normal",
                                      children: state?.status ?? "pending",
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className:
                                "mt-0.5 text-[9px] leading-relaxed text-muted",
                              children: step.description,
                            }),
                          ],
                        },
                        step.id,
                      );
                    }),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "border-t border-border/50 px-3 py-2 text-[9px] leading-relaxed text-muted",
                    children:
                      "Modo automático registra a preferência, mas instalações e restaurações continuam exigindo confirmação nesta fase.",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "border-t border-border/50 p-3",
                    children: !wizard
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                          variant: "primary",
                          size: "sm",
                          className: "w-full",
                          loading: busy,
                          onClick: () => void startWizard(),
                          "data-testid": "restore-start-wizard",
                          children: "Iniciar assistente",
                        })
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                          variant: "ghost",
                          size: "sm",
                          className: "w-full",
                          icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            RotateCcw,
                            { className: "h-3.5 w-3.5" },
                          ),
                          onClick: () => setResetOpen(true),
                          children: "Reiniciar assistente",
                        }),
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "lg:col-span-8",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: wizard
                          ? restoreStepLabel(wizard.currentStep)
                          : "Assistente de restauração",
                      }),
                      wizard?.completedAt
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                            tone: "success",
                            className: "normal-case tracking-normal",
                            children: "concluído",
                          })
                        : null,
                    ],
                  }),
                  loading
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "space-y-2 p-4",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-4 w-1/2" },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Skeleton,
                            { className: "h-4 w-full" },
                          ),
                        ],
                      })
                    : !wizard
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                          className: "p-5",
                          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            EmptyState,
                            {
                              icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                Play,
                                { className: "h-5 w-5" },
                              ),
                              title: "Nenhuma restauração em andamento",
                              description:
                                "O assistente não altera nada até você executar cada passo. Programas e países aparecem antes da ação.",
                              action: /* @__PURE__ */ (0,
                              import_jsx_runtime.jsx)(Button, {
                                size: "sm",
                                loading: busy,
                                onClick: () => void startWizard(),
                                children: "Começar",
                              }),
                            },
                          ),
                        })
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "space-y-3 p-4",
                          children: [
                            wizard.completedAt
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className:
                                      "rounded-token-sm border border-success/30 bg-success/10 px-3 py-2 text-[10px] text-success",
                                    children: [
                                      "Assistente concluído em ",
                                      formatDateTime(wizard.completedAt),
                                      ".",
                                      " ",
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("button", {
                                        type: "button",
                                        className: "underline",
                                        onClick: () =>
                                          void onNavigate("backup"),
                                        children: "Abrir backups",
                                      }),
                                    ],
                                  },
                                )
                              : null,
                            wizard.currentStep === "welcome"
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className:
                                      "text-[11px] leading-relaxed text-muted",
                                    children:
                                      "O assistente traz sete passos. Você pode pular etapas. Instalações e restaurações só acontecem quando você executa o passo.",
                                  },
                                )
                              : null,
                            wizard.currentStep === "windows-update"
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className:
                                      "text-[11px] leading-relaxed text-muted",
                                    children:
                                      "O Windows Update não é executado silenciosamente. O PostFormat verifica o winget e lembra você de instalar as atualizações.",
                                  },
                                )
                              : null,
                            wizard.currentStep === "programs"
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("p", {
                                        className: "text-[10px] text-muted",
                                        children:
                                          "Selecione programas oficiais. Instalações usam winget e podem pedir UAC.",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("div", {
                                        className:
                                          "mt-2 max-h-64 space-y-1 overflow-y-auto rounded-token-sm border border-border/50 p-2",
                                        children: packages.map((pkg) =>
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsxs)(
                                            "label",
                                            {
                                              className:
                                                "flex items-center gap-2 py-0.5",
                                              children: [
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  "input",
                                                  {
                                                    type: "checkbox",
                                                    checked:
                                                      selectedProgramIds.includes(
                                                        pkg.id,
                                                      ),
                                                    onChange: () =>
                                                      toggle(
                                                        pkg.id,
                                                        setSelectedProgramIds,
                                                      ),
                                                    className:
                                                      "accent-[rgb(var(--pf-primary-rgb))]",
                                                  },
                                                ),
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  "span",
                                                  {
                                                    className:
                                                      "min-w-0 flex-1 truncate text-[10px] text-text",
                                                    children: pkg.name,
                                                  },
                                                ),
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  "span",
                                                  {
                                                    className:
                                                      "font-mono text-[8px] text-muted",
                                                    children: pkg.id,
                                                  },
                                                ),
                                              ],
                                            },
                                            pkg.id,
                                          ),
                                        ),
                                      }),
                                    ],
                                  },
                                )
                              : null,
                            wizard.currentStep === "drivers"
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("p", {
                                        className: "text-[10px] text-muted",
                                        children:
                                          "Páginas oficiais podem ser abertas; instalações winget só ocorrem se o fabricante expõe ID.",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("div", {
                                        className:
                                          "mt-2 max-h-60 space-y-1 overflow-y-auto rounded-token-sm border border-border/50 p-2",
                                        children: peripherals.map((entry) =>
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsxs)(
                                            "label",
                                            {
                                              className:
                                                "flex items-center gap-2 py-0.5",
                                              children: [
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  "input",
                                                  {
                                                    type: "checkbox",
                                                    checked:
                                                      selectedPeripheralIds.includes(
                                                        entry.id,
                                                      ),
                                                    onChange: () =>
                                                      toggle(
                                                        entry.id,
                                                        setSelectedPeripheralIds,
                                                      ),
                                                    className:
                                                      "accent-[rgb(var(--pf-primary-rgb))]",
                                                  },
                                                ),
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  "span",
                                                  {
                                                    className:
                                                      "min-w-0 flex-1 truncate text-[10px] text-text",
                                                    children: entry.name,
                                                  },
                                                ),
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(
                                                  "span",
                                                  {
                                                    className:
                                                      "truncate font-mono text-[8px] text-muted",
                                                    children: entry.vendor,
                                                  },
                                                ),
                                              ],
                                            },
                                            entry.id,
                                          ),
                                        ),
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("label", {
                                        className:
                                          "mt-2 flex items-center gap-2 text-[10px] text-text",
                                        children: [
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("input", {
                                            type: "checkbox",
                                            checked: openOfficialPages,
                                            onChange: (event) =>
                                              setOpenOfficialPages(
                                                event.target.checked,
                                              ),
                                            className:
                                              "accent-[rgb(var(--pf-primary-rgb))]",
                                          }),
                                          "Abrir páginas oficiais dos selecionados",
                                        ],
                                      }),
                                    ],
                                  },
                                )
                              : null,
                            wizard.currentStep === "files"
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className: "space-y-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("p", {
                                        className: "text-[10px] text-muted",
                                        children:
                                          "Backups são restaurados para uma pasta nova em Documentos; nada existente é sobrescrito.",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("div", {
                                        className:
                                          "max-h-48 space-y-1 overflow-y-auto rounded-token-sm border border-border/50 p-2",
                                        children:
                                          backups.length === 0
                                            ? /* @__PURE__ */ (0,
                                              import_jsx_runtime.jsx)("p", {
                                                className:
                                                  "text-[9px] text-muted",
                                                children:
                                                  "Nenhum backup registrado.",
                                              })
                                            : backups.map((backup) =>
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsxs)(
                                                  "label",
                                                  {
                                                    className:
                                                      "flex items-center gap-2 py-0.5",
                                                    children: [
                                                      /* @__PURE__ */ (0,
                                                      import_jsx_runtime.jsx)(
                                                        "input",
                                                        {
                                                          type: "checkbox",
                                                          checked:
                                                            selectedBackupIds.includes(
                                                              backup.id,
                                                            ),
                                                          onChange: () =>
                                                            toggle(
                                                              backup.id,
                                                              setSelectedBackupIds,
                                                            ),
                                                          className:
                                                            "accent-[rgb(var(--pf-primary-rgb))]",
                                                        },
                                                      ),
                                                      /* @__PURE__ */ (0,
                                                      import_jsx_runtime.jsxs)(
                                                        "span",
                                                        {
                                                          className:
                                                            "min-w-0 flex-1 truncate text-[10px] text-text",
                                                          children: [
                                                            formatDateTime(
                                                              backup.finishedAt,
                                                            ),
                                                            " · ",
                                                            backup.filesCount,
                                                            " arquivos",
                                                          ],
                                                        },
                                                      ),
                                                      /* @__PURE__ */ (0,
                                                      import_jsx_runtime.jsx)(
                                                        "span",
                                                        {
                                                          className:
                                                            "font-mono text-[8px] text-muted",
                                                          children:
                                                            backup.encrypted
                                                              ? "cripto"
                                                              : "livre",
                                                        },
                                                      ),
                                                    ],
                                                  },
                                                  backup.id,
                                                ),
                                              ),
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("p", {
                                        className:
                                          "text-[10px] font-medium text-text",
                                        children: "Saves selecionados",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("div", {
                                        className:
                                          "max-h-40 space-y-1 overflow-y-auto rounded-token-sm border border-border/50 p-2",
                                        children:
                                          games.length === 0
                                            ? /* @__PURE__ */ (0,
                                              import_jsx_runtime.jsx)("p", {
                                                className:
                                                  "text-[9px] text-muted",
                                                children:
                                                  "Nenhum jogo na biblioteca.",
                                              })
                                            : games.map((game) =>
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsxs)(
                                                  "label",
                                                  {
                                                    className:
                                                      "flex items-center gap-2 py-0.5",
                                                    children: [
                                                      /* @__PURE__ */ (0,
                                                      import_jsx_runtime.jsx)(
                                                        "input",
                                                        {
                                                          type: "checkbox",
                                                          checked:
                                                            selectedSaveGameIds.includes(
                                                              game.id,
                                                            ),
                                                          onChange: () =>
                                                            toggle(
                                                              game.id,
                                                              setSelectedSaveGameIds,
                                                            ),
                                                          className:
                                                            "accent-[rgb(var(--pf-primary-rgb))]",
                                                        },
                                                      ),
                                                      /* @__PURE__ */ (0,
                                                      import_jsx_runtime.jsx)(
                                                        "span",
                                                        {
                                                          className:
                                                            "min-w-0 flex-1 truncate text-[10px] text-text",
                                                          children: game.name,
                                                        },
                                                      ),
                                                    ],
                                                  },
                                                  game.id,
                                                ),
                                              ),
                                      }),
                                      selectedEncryptedBackup
                                        ? /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("input", {
                                            type: "password",
                                            value: backupPassphrase,
                                            onChange: (event) =>
                                              setBackupPassphrase(
                                                event.target.value,
                                              ),
                                            placeholder:
                                              "Frase-senha do backup criptografado",
                                            className:
                                              "h-8 w-full rounded-token-sm border border-border/70 bg-elevated/40 px-2 text-[10px]",
                                          })
                                        : null,
                                    ],
                                  },
                                )
                              : null,
                            wizard.currentStep === "appearance"
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className:
                                      "text-[11px] leading-relaxed text-muted",
                                    children:
                                      "Preferências visuais completas entram com o perfil criptografado na Fase 12. Você pode aplicar ajustes do Windows pela tela Otimizar.",
                                  },
                                )
                              : null,
                            wizard.currentStep === "summary"
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "p",
                                  {
                                    className:
                                      "text-[11px] leading-relaxed text-muted",
                                    children:
                                      "O relatório final não inclui caminhos pessoais. Ele lista os passos e seus estados.",
                                  },
                                )
                              : null,
                            stepResult
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className:
                                      "rounded-token-sm border border-border/60 bg-elevated/25 px-3 py-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("p", {
                                        className:
                                          "text-[10px] font-medium text-text",
                                        children: restoreText(
                                          stepResult.messageKey,
                                        ),
                                      }),
                                      stepResult.summaryItems.length > 0
                                        ? /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("p", {
                                            className:
                                              "mt-1 text-[9px] text-muted",
                                            children: stepResult.summaryItems
                                              .map((item) =>
                                                item.count !== void 0
                                                  ? `${restoreText(item.labelKey)}: ${item.count}`
                                                  : restoreText(item.labelKey),
                                              )
                                              .join(" · "),
                                          })
                                        : null,
                                    ],
                                  },
                                )
                              : null,
                            !wizard.completedAt
                              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className:
                                      "flex flex-wrap gap-2 border-t border-border/50 pt-3",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Button, {
                                        variant: "primary",
                                        size: "sm",
                                        icon: /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(Play, {
                                          className: "h-3.5 w-3.5",
                                        }),
                                        loading: busy,
                                        disabled:
                                          !currentRequest || !stepHasSelection,
                                        onClick: requestRun,
                                        "data-testid": "restore-run-step",
                                        children: "Executar etapa",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Button, {
                                        variant: "ghost",
                                        size: "sm",
                                        icon: /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(SkipForward, {
                                          className: "h-3.5 w-3.5",
                                        }),
                                        loading: busy,
                                        onClick: () => void skipCurrent(),
                                        "data-testid": "restore-skip-step",
                                        children: "Pular etapa",
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Button, {
                                        variant: "ghost",
                                        size: "sm",
                                        icon: /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(RefreshCw, {
                                          className: "h-3.5 w-3.5",
                                        }),
                                        onClick: () => setTab("checklist"),
                                        children: "Ver checklist",
                                      }),
                                    ],
                                  },
                                )
                              : null,
                          ],
                        }),
                ],
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: pendingStep !== null,
        title: "Executar esta etapa?",
        description:
          "A etapa pode instalar programas, abrir páginas oficiais ou restaurar arquivos. Nada é feito sem esta confirmação.",
        confirmLabel: "Executar etapa",
        loading: busy,
        acknowledgement:
          "Entendo que esta etapa executa ações reais e que o Windows pode pedir UAC.",
        onCancel: () => setPendingStep(null),
        onConfirm: () => {
          if (pendingStep) executeStep(pendingStep);
        },
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: resetOpen,
        title: "Reiniciar o assistente?",
        description:
          "O progresso salvo dos sete passos será apagado. Backups, programas e arquivos já restaurados permanecem.",
        confirmLabel: "Reiniciar",
        danger: true,
        loading: busy,
        acknowledgement: "Entendo que o progresso do assistente será perdido.",
        onCancel: () => setResetOpen(false),
        onConfirm: () => void resetWizard(),
      }),
    ],
  });
}
