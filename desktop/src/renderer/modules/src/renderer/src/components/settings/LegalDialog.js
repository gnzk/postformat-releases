// src/renderer/src/components/settings/LegalDialog.tsx
function LegalDialog({ open, document: initialDocument, onClose }) {
  const [document, setDocument] = (0, import_react.useState)(initialDocument);
  const sections = document === "terms" ? TERMS_SECTIONS : PRIVACY_SECTIONS;
  (0, import_react.useEffect)(() => {
    if (open) setDocument(initialDocument);
  }, [initialDocument, open]);
  const version =
    document === "terms"
      ? brand.legal.termsVersion
      : brand.legal.privacyVersion;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
    open,
    onClose,
    title: "Termos e privacidade",
    description: `Documentos locais do ${brand.name}. Nenhum link externo é necessário.`,
    size: "md",
    testId: "legal-dialog",
    footer: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
      size: "sm",
      variant: "secondary",
      onClick: onClose,
      children: "Fechar",
    }),
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className:
          "flex flex-wrap items-center gap-2 border-b border-border/60 pb-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: document === "terms" ? "primary" : "ghost",
            onClick: () => setDocument("terms"),
            "data-testid": "legal-tab-terms",
            children: "Termos de uso",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: document === "privacy" ? "primary" : "ghost",
            onClick: () => setDocument("privacy"),
            "data-testid": "legal-tab-privacy",
            children: "Privacidade",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "neutral",
            className: "ml-auto normal-case tracking-normal",
            children: ["v", version, " · ", LEGAL_UPDATED_AT],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "mt-4 space-y-4",
        children: sections.map((section) =>
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "section",
            {
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
                  className: "text-[11px] font-semibold text-text",
                  children: section.title,
                }),
                section.paragraphs.map((paragraph) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "p",
                    {
                      className:
                        "mt-1.5 text-[10px] leading-relaxed text-muted",
                      children: paragraph,
                    },
                    paragraph,
                  ),
                ),
              ],
            },
            section.title,
          ),
        ),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className:
          "mt-5 border-t border-border/50 pt-3 text-[9px] leading-relaxed text-muted",
        children:
          "Este texto resume obrigações e práticas do app. A versão completa também acompanha o projeto em TERMS.md e PRIVACY.md e deve ser revisada pelo distribuidor antes de uma publicação comercial.",
      }),
    ],
  });
}
