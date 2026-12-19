// src/renderer/src/components/profile/ProfileListPanel.tsx
var PROFILE_LABELS = {
  gamer: "Gamer",
  work: "Trabalho",
  laptop: "Notebook",
  balanced: "Equilibrado",
  maximum: "Máximo",
};
function profileAppearanceFromWorkspace(current) {
  const presetId = useUiStore.getState().presetId;
  const sidebarCompact = useUiStore.getState().sidebarCompact;
  const animatedBackground = useUiStore.getState().animatedBackground;
  const dashboard = useUiStore.getState().dashboard;
  const motionPreference = useUiStore.getState().motionPreference;
  return AppearanceSettingsSchema.parse({
    ...current,
    theme: {
      ...current.theme,
      presetId,
    },
    layout: {
      ...current.layout,
      sidebarCompact,
      dashboard,
    },
    background: {
      ...current.background,
      kind: animatedBackground
        ? "animated"
        : current.background.kind === "animated"
          ? "gradient"
          : current.background.kind,
    },
    accessibility: {
      ...current.accessibility,
      motionPreference:
        motionPreference === "reduced"
          ? "reduce"
          : motionPreference === "full"
            ? "full"
            : "system",
    },
  });
}
function ProfileListPanel({ profile, onApplyProfile }) {
  const { data } = profile;
  const { preset } = useTheme();
  const setPreset = useUiStore((state) => state.setPreset);
  const [name, setName] = (0, import_react.useState)("");
  const [description, setDescription] = (0, import_react.useState)("");
  const [optimizationProfileId, setOptimizationProfileId] = (0,
  import_react.useState)("balanced");
  const [newName, setNewName] = (0, import_react.useState)("");
  const [deleteTarget, setDeleteTarget] = (0, import_react.useState)(null);
  const [deleteName, setDeleteName] = (0, import_react.useState)("");
  const [exportOpen, setExportOpen] = (0, import_react.useState)(false);
  const [exportPassphrase, setExportPassphrase] = (0, import_react.useState)(
    "",
  );
  const [importOpen, setImportOpen] = (0, import_react.useState)(false);
  const [importPassphrase, setImportPassphrase] = (0, import_react.useState)(
    "",
  );
  const [previewApplyAsNew, setPreviewApplyAsNew] = (0, import_react.useState)(
    true,
  );
  const active = data.active;
  const activeId = active?.id;
  const activeName = active?.name;
  const activeDescription = active?.description;
  const activeOptimization = active?.optimizationProfileId;
  (0, import_react.useEffect)(() => {
    if (!activeId) return;
    setName(activeName ?? "");
    setDescription(activeDescription ?? "");
    setOptimizationProfileId(activeOptimization ?? "balanced");
  }, [activeDescription, activeId, activeName, activeOptimization]);
  (0, import_react.useEffect)(() => {
    if (!data.security?.locked) return;
    setExportOpen(false);
    setImportOpen(false);
    setDeleteTarget(null);
    setExportPassphrase("");
    setImportPassphrase("");
  }, [data.security?.locked]);
  const targetSummary =
    data.profiles.find((entry) => entry.id === deleteTarget) ?? null;
  const saveProfile = async () => {
    if (!active) return;
    const updated = {
      ...active,
      name: name.trim(),
      description: description.trim() || void 0,
      optimizationProfileId,
      appearance: profileAppearanceFromWorkspace(active.appearance),
      updatedAt: /* @__PURE__ */ new Date().toISOString(),
    };
    const saved = await profile.updateProfile(updated);
    if (saved) {
      onApplyProfile(saved);
      setPreset(saved.appearance.theme.presetId);
    }
  };
  const create = async () => {
    if (!newName.trim()) return;
    const appearance = profileAppearanceFromWorkspace(
      active?.appearance ?? createDefaultAppearance(),
    );
    const created = await profile.createProfile(newName.trim(), appearance);
    if (created) {
      setNewName("");
      onApplyProfile(created);
    }
  };
  const switchTo = async (profileId) => {
    const switched = await profile.switchProfile(profileId);
    if (switched) onApplyProfile(switched);
  };
  const confirmDelete = async () => {
    if (!targetSummary) return;
    if (
      await profile.deleteProfile({
        profileId: targetSummary.id,
        confirmationName: deleteName,
        confirmed: true,
      })
    ) {
      setDeleteTarget(null);
      setDeleteName("");
    }
  };
  const runInspect = async () => {
    await profile.inspectImport(importPassphrase);
    setImportOpen(false);
    setImportPassphrase("");
  };
  const applyPreview = async () => {
    if (!data.importPreview) return;
    const imported = await profile.applyImport(
      data.importPreview.previewId,
      previewApplyAsNew,
    );
    if (imported) onApplyProfile(imported);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "grid gap-4 lg:grid-cols-12",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "lg:col-span-7",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Perfis salvos",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: data.profiles.length,
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "p-4",
            children: [
              data.profiles.length === 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      UserRound,
                      { className: "h-5 w-5" },
                    ),
                    title: "Nenhum perfil local",
                    description:
                      "Crie um perfil para guardar aparência, conquistas, automação e histórico local.",
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "space-y-2",
                    children: data.profiles.map((summary) => {
                      const isActive = summary.active;
                      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "div",
                        {
                          className:
                            "flex flex-wrap items-start gap-2 rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "min-w-0 flex-1",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                    "div",
                                    {
                                      className:
                                        "flex flex-wrap items-center gap-1.5",
                                      children: [
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)("p", {
                                          className:
                                            "text-[11px] font-semibold text-text",
                                          children: summary.name,
                                        }),
                                        isActive
                                          ? /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsx)(Badge, {
                                              tone: "success",
                                              className:
                                                "normal-case tracking-normal",
                                              children: "ativo",
                                            })
                                          : null,
                                        summary.locked
                                          ? /* @__PURE__ */ (0,
                                            import_jsx_runtime.jsxs)(Badge, {
                                              tone: "warning",
                                              className:
                                                "normal-case tracking-normal",
                                              children: [
                                                /* @__PURE__ */ (0,
                                                import_jsx_runtime.jsx)(Lock, {
                                                  className: "h-2.5 w-2.5",
                                                }),
                                                " bloqueado",
                                              ],
                                            })
                                          : null,
                                        /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(Badge, {
                                          tone: "neutral",
                                          className:
                                            "normal-case tracking-normal",
                                          children:
                                            summary.ownerProvider === "discord"
                                              ? "Discord"
                                              : "local",
                                        }),
                                      ],
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "p",
                                    {
                                      className: "mt-0.5 text-[9px] text-muted",
                                      children: summary.locked
                                        ? `Conteúdo cifrado · ${formatDateTime(summary.updatedAt)}`
                                        : `${PROFILE_LABELS[summary.optimizationProfileId]} · ${summary.themePresetId ?? "tema padrão"} · ${formatDateTime(summary.updatedAt)}`,
                                    },
                                  ),
                                ],
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className: "flex flex-wrap gap-1",
                                children: [
                                  !isActive
                                    ? /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Button, {
                                        size: "sm",
                                        variant: "ghost",
                                        className: "h-7 px-2 text-[9px]",
                                        icon: /* @__PURE__ */ (0,
                                        import_jsx_runtime.jsx)(
                                          ArrowRightLeft,
                                          { className: "h-3 w-3" },
                                        ),
                                        disabled: data.busy,
                                        onClick: () =>
                                          void switchTo(summary.id),
                                        children: summary.locked
                                          ? "Abrir"
                                          : "Ativar",
                                      })
                                    : null,
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    Button,
                                    {
                                      size: "sm",
                                      variant: "ghost",
                                      className:
                                        "h-7 px-2 text-[9px] text-danger",
                                      icon: /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)(Trash2, {
                                        className: "h-3 w-3",
                                      }),
                                      title: summary.locked
                                        ? "Desbloqueie o perfil para excluí-lo"
                                        : "Excluir este perfil",
                                      disabled:
                                        data.busy ||
                                        summary.locked ||
                                        data.profiles.length <= 1,
                                      onClick: () => {
                                        setDeleteTarget(summary.id);
                                        setDeleteName("");
                                      },
                                      children: "Excluir",
                                    },
                                  ),
                                ],
                              },
                            ),
                          ],
                        },
                        summary.id,
                      );
                    }),
                  }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "mt-4 border-t border-border/50 pt-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[10px] font-medium text-text",
                    children: "Novo perfil",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-2 flex flex-wrap gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                        value: newName,
                        onChange: (event) => setNewName(event.target.value),
                        maxLength: 60,
                        placeholder: "Ex.: Trabalho, Notebook",
                        "aria-label": "Nome do novo perfil",
                        className:
                          "h-9 min-w-[160px] flex-1 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                        "data-testid": "profile-new-name",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        size: "sm",
                        variant: "secondary",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Plus,
                          { className: "h-3.5 w-3.5" },
                        ),
                        loading: data.busy,
                        disabled: !newName.trim(),
                        onClick: () => void create(),
                        "data-testid": "profile-create",
                        children: "Criar",
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "mt-3 flex flex-wrap gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "ghost",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      Download,
                      { className: "h-3.5 w-3.5" },
                    ),
                    disabled: !active || data.busy,
                    onClick: () => setExportOpen(true),
                    "data-testid": "profile-export-open",
                    children: "Exportar ativo",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "ghost",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
                      className: "h-3.5 w-3.5",
                    }),
                    disabled: data.busy,
                    onClick: () => setImportOpen(true),
                    "data-testid": "profile-import-open",
                    children: "Importar perfil",
                  }),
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
                className: "h-4 w-4 text-secondary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Meu perfil",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "primary",
                className: "ml-auto normal-case tracking-normal",
                children: preset.name,
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "p-4",
            children: active
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "space-y-3",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                      className: "block",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                          className:
                            "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                          children: "Nome",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                          value: name,
                          onChange: (event) => setName(event.target.value),
                          maxLength: 60,
                          className:
                            "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                          "data-testid": "profile-name",
                        }),
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                      className: "block",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                          className:
                            "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                          children: "Descrição",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          "textarea",
                          {
                            value: description,
                            onChange: (event) =>
                              setDescription(event.target.value),
                            maxLength: 200,
                            rows: 2,
                            className:
                              "w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 py-2 text-[10px] text-text outline-none",
                          },
                        ),
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                      className: "block",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                          className:
                            "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                          children: "Perfil de otimização",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
                          value: optimizationProfileId,
                          onChange: (event) =>
                            setOptimizationProfileId(event.target.value),
                          className:
                            "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                          children: Object.entries(PROFILE_LABELS).map(
                            ([value, label]) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "option",
                                {
                                  value,
                                  children: label,
                                },
                                value,
                              ),
                          ),
                        }),
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-[9px] leading-relaxed text-muted",
                      children:
                        "Aparência, dashboard e preferências de movimento atuais serão gravados neste perfil. Aplicar um perfil restaura tema, sidebar compacta, fundo animado e movimento; o dashboard fica salvo para uso futuro. Tweaks não são reaplicados automaticamente.",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      size: "sm",
                      variant: "primary",
                      className: "w-full",
                      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {
                        className: "h-3.5 w-3.5",
                      }),
                      loading: data.busy,
                      disabled: !name.trim(),
                      onClick: () => void saveProfile(),
                      "data-testid": "profile-save",
                      children: "Salvar perfil ativo",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                      size: "sm",
                      variant: "ghost",
                      className: "w-full",
                      onClick: () =>
                        active && setPreset(active.appearance.theme.presetId),
                      children: "Aplicar tema deste perfil",
                    }),
                  ],
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "text-[10px] leading-relaxed text-muted",
                  children:
                    "O perfil ativo está bloqueado ou indisponível. Abra a aba Segurança para desbloquear.",
                }),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
        open: deleteTarget !== null,
        onClose: () => setDeleteTarget(null),
        title: "Excluir perfil",
        description:
          "Esta ação apaga o arquivo cifrado local e a chave DPAPI deste perfil.",
        size: "sm",
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          import_jsx_runtime.Fragment,
          {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => setDeleteTarget(null),
                children: "Cancelar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "danger",
                size: "sm",
                loading: data.busy,
                disabled: deleteName !== targetSummary?.name,
                onClick: () => void confirmDelete(),
                "data-testid": "profile-delete-confirm",
                children: "Excluir perfil",
              }),
            ],
          },
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "text-[10px] text-text",
            children: [
              "Digite ",
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "font-mono",
                children: targetSummary?.name,
              }),
              " para confirmar.",
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
            value: deleteName,
            onChange: (event) => setDeleteName(event.target.value),
            "aria-label": "Nome do perfil para confirmar",
            className:
              "mt-2 h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
        open: exportOpen,
        onClose: () => {
          setExportOpen(false);
          setExportPassphrase("");
        },
        title: "Exportar perfil cifrado",
        description:
          "O arquivo exige uma frase-senha e pode ser importado em outro PC.",
        size: "sm",
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          import_jsx_runtime.Fragment,
          {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => {
                  setExportOpen(false);
                  setExportPassphrase("");
                },
                children: "Cancelar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "primary",
                size: "sm",
                loading: data.busy,
                disabled: exportPassphrase.length < 8,
                onClick: () => {
                  profile.exportProfile(exportPassphrase).then((result) => {
                    if (result) {
                      setExportOpen(false);
                      setExportPassphrase("");
                    }
                  });
                },
                "data-testid": "profile-export-confirm",
                children: "Exportar",
              }),
            ],
          },
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
            type: "password",
            value: exportPassphrase,
            onChange: (event) => setExportPassphrase(event.target.value),
            minLength: 8,
            maxLength: 256,
            placeholder: "Frase-senha (mínimo 8 caracteres)",
            "aria-label": "Frase-senha de exportação",
            className:
              "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-2 text-[9px] leading-relaxed text-muted",
            children:
              "A frase não é salva. Sem ela, o arquivo não pode ser importado.",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
        open: importOpen,
        onClose: () => {
          setImportOpen(false);
          setImportPassphrase("");
        },
        title: "Importar perfil exportado",
        description:
          "O arquivo será aberto pelo diálogo do Windows. A frase-senha é usada apenas nesta operação.",
        size: "sm",
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          import_jsx_runtime.Fragment,
          {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => {
                  setImportOpen(false);
                  setImportPassphrase("");
                },
                children: "Cancelar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "primary",
                size: "sm",
                loading: data.busy,
                disabled: importPassphrase.length < 8,
                onClick: () => void runInspect(),
                "data-testid": "profile-import-inspect",
                children: "Escolher arquivo",
              }),
            ],
          },
        ),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
          type: "password",
          value: importPassphrase,
          onChange: (event) => setImportPassphrase(event.target.value),
          minLength: 8,
          maxLength: 256,
          placeholder: "Frase-senha do arquivo",
          "aria-label": "Frase-senha de importação",
          className:
            "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
        open: data.importPreview !== null,
        onClose: profile.clearImportPreview,
        title: "Prévia da importação",
        description:
          "Revise os dados antes de aplicar. Caminhos locais e histórico volátil foram removidos.",
        size: "md",
        footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          import_jsx_runtime.Fragment,
          {
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: profile.clearImportPreview,
                children: "Cancelar",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "primary",
                size: "sm",
                loading: data.busy,
                onClick: () => void applyPreview(),
                "data-testid": "profile-import-apply",
                children: "Importar",
              }),
            ],
          },
        ),
        children: data.importPreview
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "space-y-3 text-[10px] text-muted",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "text-[12px] font-semibold text-text",
                  children: data.importPreview.name,
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  children: [
                    data.importPreview.ownerProvider,
                    " · ",
                    data.importPreview.themePresetId,
                    " ·",
                    " ",
                    data.importPreview.optimizationProfileId,
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "font-mono text-[9px]",
                  children: data.importPreview.sourceFileName,
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "grid grid-cols-2 gap-1 sm:grid-cols-4",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                      children: [
                        data.importPreview.appliedTweaksCount,
                        " tweaks registrados",
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                      children: [
                        data.importPreview.programsCount,
                        " programas",
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                      children: [
                        data.importPreview.gameProfilesCount,
                        " perfis de jogo",
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                      children: [
                        data.importPreview.automationRulesCount,
                        " regras",
                      ],
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "flex items-center gap-2 text-[10px] text-text",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "checkbox",
                      checked: previewApplyAsNew,
                      onChange: (event) =>
                        setPreviewApplyAsNew(event.target.checked),
                    }),
                    "Importar como novo perfil (recomendado)",
                  ],
                }),
                data.importPreview.warnings.length > 0
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className:
                        "rounded-token-sm border border-warning/30 bg-warning/10 px-3 py-2 text-[9px] leading-relaxed text-warning",
                      children: data.importPreview.warnings.map((warning) =>
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          "p",
                          { children: ["· ", phase12ErrorText(warning)] },
                          warning,
                        ),
                      ),
                    })
                  : null,
              ],
            })
          : null,
      }),
    ],
  });
}
