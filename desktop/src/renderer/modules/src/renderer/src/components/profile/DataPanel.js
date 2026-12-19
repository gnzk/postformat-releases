// src/renderer/src/components/profile/DataPanel.tsx
function DataPanel({ profile }) {
  const { data } = profile;
  const [encrypt, setEncrypt] = (0, import_react.useState)(true);
  const [passphrase, setPassphrase] = (0, import_react.useState)("");
  const [deleteLocal, setDeleteLocal] = (0, import_react.useState)(true);
  const [deleteCloud, setDeleteCloud] = (0, import_react.useState)(false);
  const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    if (data.security?.locked) setPassphrase("");
  }, [data.security?.locked]);
  (0, import_react.useEffect)(() => {
    if (!data.cloud?.configured) setDeleteCloud(false);
  }, [data.cloud?.configured]);
  const canExport = !encrypt || passphrase.length >= 8;
  const canDelete = deleteLocal || deleteCloud;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "grid gap-4 lg:grid-cols-12",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "p-4 lg:col-span-7",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Exportar meus dados",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: "JSON",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-2 text-[10px] leading-relaxed text-muted",
            children:
              "Inclui a sessão sanitizada e os perfis locais que estiverem desbloqueados. Perfis bloqueados não são decifrados e aparecem apenas como pendência. O arquivo é escolhido pelo diálogo do Windows.",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
            className: "mt-3 flex items-center gap-2 text-[10px] text-text",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                type: "checkbox",
                checked: encrypt,
                onChange: (event) => {
                  setEncrypt(event.target.checked);
                  if (!event.target.checked) setPassphrase("");
                },
                className: "accent-[rgb(var(--pf-primary-rgb))]",
              }),
              "Cifrar o arquivo com frase-senha",
            ],
          }),
          encrypt
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                type: "password",
                value: passphrase,
                onChange: (event) => setPassphrase(event.target.value),
                minLength: 8,
                maxLength: 256,
                placeholder: "Frase-senha da exportação",
                "aria-label": "Frase-senha da exportação de dados",
                className:
                  "mt-2 h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                "data-testid": "data-export-passphrase",
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "secondary",
            className: "mt-3",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, {
              className: "h-3.5 w-3.5",
            }),
            loading: data.busy,
            disabled: !canExport,
            onClick: () => {
              profile
                .exportData(encrypt, encrypt ? passphrase : void 0)
                .then((path) => {
                  if (path) setPassphrase("");
                });
            },
            "data-testid": "data-export",
            children: "Exportar dados",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "p-4 lg:col-span-5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
                className: "h-4 w-4 text-danger",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Apagar dados de perfil",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-2 text-[10px] leading-relaxed text-muted",
            children:
              "Esta ação é irreversível. Os perfis locais, suas chaves DPAPI e a sessão atual são removidos. Cofre, backups, configurações do app e a identidade Discord no Supabase não são apagados.",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "mt-3 space-y-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                className: "flex items-center gap-2 text-[10px] text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                    type: "checkbox",
                    checked: deleteLocal,
                    onChange: (event) => setDeleteLocal(event.target.checked),
                    className: "accent-[rgb(var(--pf-danger-rgb))]",
                  }),
                  "Apagar perfis locais e sessão",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                className: "flex items-center gap-2 text-[10px] text-text",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                    type: "checkbox",
                    checked: deleteCloud,
                    disabled: !data.cloud?.configured,
                    onChange: (event) => setDeleteCloud(event.target.checked),
                    className: "accent-[rgb(var(--pf-danger-rgb))]",
                  }),
                  "Apagar perfis cifrados da nuvem",
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "danger",
            className: "mt-3 w-full",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
              className: "h-3.5 w-3.5",
            }),
            disabled: !canDelete || data.busy,
            onClick: () => setConfirmOpen(true),
            "data-testid": "data-delete-open",
            children: "Apagar dados selecionados",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
        open: confirmOpen,
        title: "Apagar os dados selecionados?",
        description: "Não há como desfazer esta operação pelo PostFormat.",
        confirmLabel: "Apagar definitivamente",
        danger: true,
        dangerNote:
          "Os dados selecionados serão apagados sem possibilidade de desfazer.",
        loading: data.busy,
        acknowledgement:
          "Entendo que os dados selecionados serão apagados de forma irreversível e que a sessão será encerrada.",
        onCancel: () => setConfirmOpen(false),
        onConfirm: () => {
          profile.deleteAccount(deleteLocal, deleteCloud).then((success) => {
            if (success) setConfirmOpen(false);
          });
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className:
            "flex items-start gap-2 rounded-token-sm border border-danger/30 bg-danger/10 px-3 py-2 text-[10px] leading-relaxed text-danger",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
              className: "mt-0.5 h-3.5 w-3.5 shrink-0",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
              children: [
                "Local: ",
                deleteLocal ? "sim" : "não",
                " · Nuvem: ",
                deleteCloud ? "sim" : "não",
                ".",
              ],
            }),
          ],
        }),
      }),
    ],
  });
}
