// src/renderer/src/pages/DriversPage.tsx
function DriversPage() {
  const [catalog, setCatalog] = (0, import_react.useState)([]);
  const [suggestions, setSuggestions] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [busyId, setBusyId] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const [job, setJob] = (0, import_react.useState)(null);
  const [jobId, setJobId] = (0, import_react.useState)(null);
  const [customName, setCustomName] = (0, import_react.useState)("");
  const [customUrl, setCustomUrl] = (0, import_react.useState)("");
  const mounted = (0, import_react.useRef)(true);
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const bridge = getBridge();
      const [catalogResult, suggestionsResult] = await Promise.allSettled([
        bridge.peripherals.list(),
        bridge.peripherals.suggest(),
      ]);
      if (!mounted.current) return;
      if (catalogResult.status === "fulfilled")
        setCatalog(unwrap(catalogResult.value));
      else setError(friendlyBridgeError(catalogResult.reason));
      if (suggestionsResult.status === "fulfilled")
        setSuggestions(unwrap(suggestionsResult.value));
      else setSuggestions([]);
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setLoading(false);
    }
  };
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
  }, []);
  (0, import_react.useEffect)(() => {
    if (!jobId) return;
    let active = true;
    const tick = async () => {
      try {
        const current = unwrap(await getBridge().winget.getJob(jobId));
        if (!active || !current) return;
        setJob(current);
        if (
          ["succeeded", "failed", "partial", "cancelled"].includes(
            current.status,
          )
        )
          setJobId(null);
      } catch (cause) {
        if (active) {
          setError(friendlyBridgeError(cause));
          setJobId(null);
        }
      }
    };
    tick();
    const timer = window.setInterval(() => void tick(), 700);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [jobId]);
  const suggestedIds = (0, import_react.useMemo)(
    () =>
      new Set(
        suggestions
          .filter((suggestion) => suggestion.matchesHardware)
          .map((suggestion) => suggestion.entry.id),
      ),
    [suggestions],
  );
  const openPage = async (entry) => {
    setBusyId(entry.id);
    setError(null);
    setNotice(null);
    try {
      const result = await getBridge().peripherals.openPage(entry.id);
      if (!result.ok)
        throw new Error(
          result.error.messageKey === "errors.peripherals.hostNotAllowed"
            ? "Este domínio personalizado não está na allowlist de links oficiais. Adicione um link de um fabricante suportado."
            : result.error.messageKey,
        );
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message
          ? cause.message
          : friendlyBridgeError(cause),
      );
    } finally {
      setBusyId(null);
    }
  };
  const install = async (entry) => {
    setBusyId(entry.id);
    setError(null);
    setNotice(null);
    try {
      const result = unwrap(await getBridge().peripherals.install(entry.id));
      if (result.mode === "winget-install" && result.jobId) {
        setJob(null);
        setJobId(result.jobId);
      } else if (result.officialUrl)
        setNotice(
          "Este fabricante não tem instalação winget; use o botão “Página oficial”.",
        );
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setBusyId(null);
    }
  };
  const addCustom = async () => {
    setError(null);
    setNotice(null);
    try {
      unwrap(
        await getBridge().peripherals.addCustom({
          name: customName.trim(),
          officialUrl: customUrl.trim(),
        }),
      );
      setCustomName("");
      setCustomUrl("");
      setNotice("Link oficial personalizado adicionado.");
      await load();
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    }
  };
  const removeCustom = async (entry) => {
    try {
      unwrap(await getBridge().peripherals.removeCustom(entry.id));
      await load();
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-6 pb-8",
    "data-testid": "drivers-page",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className:
              "font-mono text-sm uppercase tracking-[0.24em] text-secondary",
            children: "Fabricantes oficiais",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
            className:
              "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
            children: "Drivers e periféricos",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-1 max-w-2xl text-sm text-muted",
            children:
              "Softwares de mouse, teclado, headset e GPU com links oficiais dos fabricantes. O PostFormat nunca baixa drivers de fontes não oficiais.",
          }),
        ],
      }),
      error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-start justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger",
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
                onClick: () => setError(null),
                "aria-label": "Fechar erro",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      notice
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className:
              "rounded-token border border-border/60 bg-elevated/25 px-4 py-2 text-sm text-muted",
            children: notice,
          })
        : null,
      job
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WingetJobPanel, {
            job,
            onCancel: () => void getBridge().winget.cancel(jobId ?? ""),
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "mb-2 flex items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                className: "h-4 w-4 text-success",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                className: "text-base font-semibold text-text",
                children: "Sugeridos para este PC",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "success",
                className: "ml-auto normal-case tracking-normal",
                children: "hardware detectado localmente",
              }),
            ],
          }),
          loading
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "grid gap-3 md:grid-cols-2 xl:grid-cols-3",
                children: Array.from({ length: 3 }, (_, index) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    Skeleton,
                    { className: "h-40 w-full" },
                    index,
                  ),
                ),
              })
            : suggestedIds.size === 0
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className:
                    "rounded-token border border-dashed border-border/70 px-4 py-3 text-sm text-muted",
                  children:
                    "Nenhum link oficial combina com o hardware detectado. Veja o catálogo abaixo.",
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "grid gap-3 md:grid-cols-2 xl:grid-cols-3",
                  children: suggestions.filter((suggestion) => suggestion.matchesHardware).slice(0, 6).map((suggestion) =>
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      PeripheralCard,
                      {
                        entry: suggestion.entry,
                        suggested: suggestion.matchesHardware,
                        isCustom: suggestion.entry.vendor === "Personalizado",
                        busy: busyId === suggestion.entry.id,
                        onInstall: () => void install(suggestion.entry),
                        onOpen: () => void openPage(suggestion.entry),
                      },
                      suggestion.entry.id,
                    ),
                  ),
                }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "mb-2 flex items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                className: "text-base font-semibold text-text",
                children: "Catálogo oficial",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "ml-auto font-mono text-xs text-muted",
                children: [catalog.length, " links"],
              }),
            ],
          }),
          loading
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "grid gap-3 md:grid-cols-2 xl:grid-cols-3",
                children: Array.from({ length: 6 }, (_, index) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    Skeleton,
                    { className: "h-40 w-full" },
                    index,
                  ),
                ),
              })
            : catalog.length === 0
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
                  icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
                    className: "h-5 w-5",
                  }),
                  title: "Nenhum link disponível",
                  description:
                    "O catálogo de periféricos está vazio ou não pôde ser lido.",
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "grid gap-3 md:grid-cols-2 xl:grid-cols-3",
                  children: catalog.map((entry) =>
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      PeripheralCard,
                      {
                        entry,
                        suggested: suggestedIds.has(entry.id),
                        isCustom: entry.vendor === "Personalizado",
                        busy: busyId === entry.id,
                        onInstall: () => void install(entry),
                        onOpen: () => void openPage(entry),
                        ...(entry.vendor === "Personalizado"
                          ? { onRemove: () => void removeCustom(entry) }
                          : {}),
                      },
                      entry.id,
                    ),
                  ),
                }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "p-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-base font-semibold text-text",
                children: "Adicionar link oficial",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-1 text-sm leading-relaxed text-muted",
            children:
              "Informe o nome e uma URL HTTPS oficial. Domínios fora da allowlist de links do app não serão abertos, mesmo que o item seja salvo.",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "mt-2 grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                value: customName,
                onChange: (event) => setCustomName(event.target.value),
                placeholder: "Nome do periférico",
                "aria-label": "Nome do periférico",
                maxLength: 160,
                className:
                  "h-9 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-sm text-text outline-none",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                type: "url",
                value: customUrl,
                onChange: (event) => setCustomUrl(event.target.value),
                placeholder: "https://fabricante.com/download",
                "aria-label": "URL oficial",
                maxLength: 2048,
                className:
                  "h-9 rounded-token-sm border border-border/70 bg-elevated/35 px-3 font-mono text-sm text-text outline-none",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "secondary",
                size: "sm",
                "data-testid": "drivers-add-custom",
                disabled: !customName.trim() || !customUrl.trim(),
                onClick: () => void addCustom(),
                children: "Adicionar",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
