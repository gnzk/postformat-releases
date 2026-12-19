// src/renderer/src/components/overlays/OverlayApp.tsx
function MetricValue({ label, value, icon, testId }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "rounded-token-sm border border-border/50 bg-elevated/30 px-2.5 py-2",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-center gap-1.5 text-muted",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "text-primary",
            children: icon,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "font-mono text-[8px] uppercase tracking-[0.14em]",
            children: label,
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-0.5 font-mono text-sm text-text",
        "data-testid": testId,
        children: value,
      }),
    ],
  });
}
/**
 * Renderer do mini-overlay. Roda no mesmo processo sandboxed do app principal,
 * com a mesma ponte IPC validada — sem Node, shell ou acesso genérico.
 */
function OverlayApp() {
  const [settings, setSettings] = (0, import_react.useState)(null);
  const [metrics, setMetrics] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)(null);
  const [pending, setPending] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    document.documentElement.classList.add("pf-overlay-mode");
    document.body.classList.add("pf-overlay-mode");
    return () => {
      document.documentElement.classList.remove("pf-overlay-mode");
      document.body.classList.remove("pf-overlay-mode");
    };
  }, []);
  (0, import_react.useEffect)(() => {
    let active = true;
    const tick = async () => {
      try {
        const bridge = getBridge();
        const [settingsResult, metricsResult] = await Promise.all([
          bridge.overlay.getSettings(),
          bridge.overlay.getMetrics(),
        ]);
        if (!active) return;
        setSettings(unwrap(settingsResult));
        setMetrics(unwrap(metricsResult));
        setError(null);
      } catch (cause) {
        if (active) setError(friendlyBridgeError(cause));
      }
    };
    tick();
    const timer = window.setInterval(() => void tick(), 4e3);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);
  const disableOverlay = (0, import_react.useCallback)(async () => {
    if (!settings || pending) return;
    setPending(true);
    try {
      unwrap(
        await getBridge().overlay.updateSettings({
          ...settings,
          enabled: false,
        }),
      );
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    } finally {
      setPending(false);
    }
  }, [pending, settings]);
  const openMain = (0, import_react.useCallback)(() => {
    getBridge()
      .app.showMain()
      .catch(() => void 0);
  }, []);
  const showCpu = settings?.showCpu ?? true;
  const showRam = settings?.showRam ?? true;
  const showPing = settings?.showPing ?? true;
  const showGpu = settings?.showGpu ?? true;
  const showFps = settings?.showFps ?? false;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "flex h-screen w-screen items-stretch p-1.5",
    "data-testid": "overlay-root",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className:
        "pf-overlay-card flex min-h-0 w-full flex-col overflow-hidden rounded-token border border-primary/30 bg-surface/90 shadow-token-glow backdrop-blur-xl",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
          className:
            "pf-overlay-drag flex shrink-0 items-center gap-2 border-b border-border/60 px-3 py-2",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {
              size: "sm",
              className: "h-6 w-6 rounded-token-sm",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "min-w-0 flex-1",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className:
                    "font-display text-[11px] font-semibold leading-tight text-text",
                  children: "PostFormat",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className:
                    "font-mono text-[8px] uppercase tracking-[0.14em] text-muted",
                  children: "mini-overlay",
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
              type: "button",
              "aria-label": "Abrir PostFormat",
              title: "Abrir PostFormat",
              "data-testid": "overlay-open-main",
              onClick: openMain,
              className:
                "pf-overlay-no-drag grid h-6 w-6 place-items-center rounded-token-sm text-muted transition-colors hover:bg-elevated hover:text-text",
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                ExternalLink,
                {
                  className: "h-3.5 w-3.5",
                  "aria-hidden": "true",
                },
              ),
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
              type: "button",
              "aria-label": "Fechar mini-overlay",
              title: "Fechar mini-overlay",
              "data-testid": "overlay-close",
              disabled: pending,
              onClick: () => void disableOverlay(),
              className:
                "pf-overlay-no-drag grid h-6 w-6 place-items-center rounded-token-sm text-muted transition-colors hover:bg-danger/15 hover:text-danger disabled:opacity-40",
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                className: "h-3.5 w-3.5",
                "aria-hidden": "true",
              }),
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "min-h-0 flex-1 px-3 py-2",
          children: error
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex h-full flex-col items-center justify-center gap-1 text-center",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[10px] font-semibold text-danger",
                    children: "Leitura indisponível",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "font-mono text-[9px] text-muted",
                    children: error,
                  }),
                ],
              })
            : !settings
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "flex h-full items-center justify-center",
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[10px] text-muted",
                    children: "Carregando métricas…",
                  }),
                })
              : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "grid h-full grid-cols-2 gap-1.5",
                  children: [
                    showCpu
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          MetricValue,
                          {
                            label: "CPU",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Cpu,
                              { className: "h-3 w-3" },
                            ),
                            testId: "overlay-cpu",
                            value:
                              metrics?.cpuPercent !== null &&
                              metrics?.cpuPercent !== void 0
                                ? `${formatNumber(metrics.cpuPercent)}%`
                                : "—",
                          },
                        )
                      : null,
                    showRam
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          MetricValue,
                          {
                            label: "RAM",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              MemoryStick,
                              { className: "h-3 w-3" },
                            ),
                            testId: "overlay-ram",
                            value:
                              metrics?.ramPercent !== null &&
                              metrics?.ramPercent !== void 0
                                ? `${formatNumber(metrics.ramPercent)}%`
                                : "—",
                          },
                        )
                      : null,
                    showPing
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          MetricValue,
                          {
                            label: "Ping",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Wifi,
                              { className: "h-3 w-3" },
                            ),
                            testId: "overlay-ping",
                            value:
                              metrics?.pingMs !== null &&
                              metrics?.pingMs !== void 0
                                ? `${formatNumber(metrics.pingMs)} ms`
                                : "—",
                          },
                        )
                      : null,
                    showGpu
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          MetricValue,
                          {
                            label: "GPU",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Gauge,
                              { className: "h-3 w-3" },
                            ),
                            testId: "overlay-gpu",
                            value: "—",
                          },
                        )
                      : null,
                    showFps
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          MetricValue,
                          {
                            label: "FPS",
                            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Activity,
                              { className: "h-3 w-3" },
                            ),
                            testId: "overlay-fps",
                            value: "—",
                          },
                        )
                      : null,
                  ],
                }),
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
          className:
            "flex shrink-0 items-center gap-2 border-t border-border/50 px-3 py-1.5",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
              tone: "success",
              className: "normal-case tracking-normal",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "h-1.5 w-1.5 rounded-full bg-success",
                  "aria-hidden": "true",
                }),
                " local",
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              className: "ml-auto font-mono text-[8px] text-muted",
              children: metrics
                ? `atualizado ${new Date(metrics.capturedAt).toLocaleTimeString("pt-BR")}`
                : "sem leitura",
            }),
          ],
        }),
      ],
    }),
  });
}
