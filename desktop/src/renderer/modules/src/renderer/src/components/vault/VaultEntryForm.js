// src/renderer/src/components/vault/VaultEntryForm.tsx
function initialState(entry) {
  if (!entry)
    return {
      type: "note",
      title: "",
      body: "",
      productName: "",
      licenseKey: "",
      service: "",
      username: "",
      email: "",
      recoveryUrl: "",
      codes: "",
      note: "",
    };
  const base = {
    type: entry.content.type,
    title: "",
    body: "",
    productName: "",
    licenseKey: "",
    service: "",
    username: "",
    email: "",
    recoveryUrl: "",
    codes: "",
    note: "",
  };
  switch (entry.content.type) {
    case "note":
      return {
        ...base,
        title: entry.content.title,
        body: entry.content.body,
      };
    case "license":
      return {
        ...base,
        productName: entry.content.productName,
        licenseKey: entry.content.licenseKey,
        note: entry.content.note ?? "",
      };
    case "account":
      return {
        ...base,
        service: entry.content.service,
        username: entry.content.username,
        email: entry.content.email ?? "",
        recoveryUrl: entry.content.recoveryUrl ?? "",
        note: entry.content.note ?? "",
      };
    case "recovery-code":
      return {
        ...base,
        service: entry.content.service,
        codes: entry.content.codes.join("\n"),
        note: entry.content.note ?? "",
      };
  }
}
function inputClass() {
  return "mt-1 h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2.5 text-[11px] text-text outline-none";
}
function VaultEntryForm({ entry, busy, onSave, onCancel }) {
  const [form, setForm] = (0, import_react.useState)(() => initialState(entry));
  const update = (patch) =>
    setForm((current) => ({
      ...current,
      ...patch,
    }));
  const buildContent = () => {
    switch (form.type) {
      case "note":
        if (!form.title.trim()) return null;
        return {
          type: "note",
          title: form.title.trim(),
          body: form.body,
        };
      case "license":
        if (!form.productName.trim() || !form.licenseKey.trim()) return null;
        return {
          type: "license",
          productName: form.productName.trim(),
          licenseKey: form.licenseKey.trim(),
          ...(form.note.trim() ? { note: form.note.trim() } : {}),
        };
      case "account":
        if (!form.service.trim()) return null;
        return {
          type: "account",
          service: form.service.trim(),
          username: form.username.trim(),
          ...(form.email.trim() ? { email: form.email.trim() } : {}),
          ...(form.recoveryUrl.trim()
            ? { recoveryUrl: form.recoveryUrl.trim() }
            : {}),
          ...(form.note.trim() ? { note: form.note.trim() } : {}),
        };
      case "recovery-code": {
        const codes = form.codes
          .split(/\r?\n/)
          .map((code) => code.trim())
          .filter(Boolean);
        if (!form.service.trim() || codes.length === 0) return null;
        return {
          type: "recovery-code",
          service: form.service.trim(),
          codes,
          ...(form.note.trim() ? { note: form.note.trim() } : {}),
        };
      }
    }
  };
  const content = buildContent();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-3",
    "data-testid": "vault-entry-form",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
        className: "block text-[10px] text-text",
        children: [
          "Tipo",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
            value: form.type,
            onChange: (event) => update({ type: event.target.value }),
            "data-testid": "vault-type",
            className: inputClass(),
            children: Object.entries(VAULT_TYPE_LABELS).map(([value, label]) =>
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
      form.type === "note"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            import_jsx_runtime.Fragment,
            {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Título",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: form.title,
                      maxLength: 120,
                      onChange: (event) =>
                        update({ title: event.target.value }),
                      className: inputClass(),
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Conteúdo",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
                      value: form.body,
                      maxLength: 2e4,
                      onChange: (event) => update({ body: event.target.value }),
                      rows: 6,
                      className:
                        "mt-1 w-full resize-none rounded-token-sm border border-border/70 bg-elevated/35 p-2 text-[11px] text-text outline-none",
                    }),
                  ],
                }),
              ],
            },
          )
        : null,
      form.type === "license"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            import_jsx_runtime.Fragment,
            {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Produto",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: form.productName,
                      maxLength: 160,
                      onChange: (event) =>
                        update({ productName: event.target.value }),
                      className: inputClass(),
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Chave de licença",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: form.licenseKey,
                      maxLength: 500,
                      onChange: (event) =>
                        update({ licenseKey: event.target.value }),
                      className: `${inputClass()} font-mono`,
                    }),
                  ],
                }),
              ],
            },
          )
        : null,
      form.type === "account"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            import_jsx_runtime.Fragment,
            {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Serviço",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: form.service,
                      maxLength: 120,
                      onChange: (event) =>
                        update({ service: event.target.value }),
                      className: inputClass(),
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Usuário",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: form.username,
                      maxLength: 200,
                      onChange: (event) =>
                        update({ username: event.target.value }),
                      className: inputClass(),
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "E-mail (opcional)",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      type: "email",
                      value: form.email,
                      maxLength: 254,
                      onChange: (event) =>
                        update({ email: event.target.value }),
                      className: inputClass(),
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "URL de recuperação (opcional)",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: form.recoveryUrl,
                      maxLength: 2048,
                      onChange: (event) =>
                        update({ recoveryUrl: event.target.value }),
                      className: inputClass(),
                    }),
                  ],
                }),
              ],
            },
          )
        : null,
      form.type === "recovery-code"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            import_jsx_runtime.Fragment,
            {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Serviço",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                      value: form.service,
                      maxLength: 120,
                      onChange: (event) =>
                        update({ service: event.target.value }),
                      className: inputClass(),
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                  className: "block text-[10px] text-text",
                  children: [
                    "Códigos (um por linha)",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
                      value: form.codes,
                      onChange: (event) =>
                        update({ codes: event.target.value }),
                      rows: 5,
                      className:
                        "mt-1 w-full resize-none rounded-token-sm border border-border/70 bg-elevated/35 p-2 font-mono text-[10px] text-text outline-none",
                    }),
                  ],
                }),
              ],
            },
          )
        : null,
      form.type !== "note"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
            className: "block text-[10px] text-text",
            children: [
              "Nota (opcional)",
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                value: form.note,
                maxLength: 2e3,
                onChange: (event) => update({ note: event.target.value }),
                className: inputClass(),
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex justify-end gap-2 border-t border-border/50 pt-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "sm",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
              className: "h-3.5 w-3.5",
            }),
            onClick: onCancel,
            children: "Cancelar",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "primary",
            size: "sm",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {
              className: "h-3.5 w-3.5",
            }),
            loading: busy,
            disabled: !content,
            "data-testid": "vault-save",
            onClick: () => {
              if (content) onSave(content);
            },
            children: "Salvar no cofre",
          }),
        ],
      }),
    ],
  });
}
