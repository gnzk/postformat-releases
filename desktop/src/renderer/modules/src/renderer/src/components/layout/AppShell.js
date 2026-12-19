// src/renderer/src/components/layout/AppShell.tsx
function RuntimeError({ code, onRetry }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex min-h-[60vh] flex-col items-center justify-center text-center",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className:
          "grid h-16 w-16 place-items-center rounded-token-lg border border-danger/30 bg-danger/10 text-danger",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
          className: "h-7 w-7",
          "aria-hidden": "true",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
        className: "mt-5 font-display text-2xl font-semibold text-text",
        children: "O núcleo não respondeu",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "mt-2 max-w-md text-sm text-muted",
        children: [
          "A ponte segura do Electron não entregou as informações do aplicativo. Código:",
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "font-mono text-danger",
            children: code,
          }),
          ".",
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        variant: "primary",
        size: "md",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
          className: "h-4 w-4",
        }),
        className: "mt-5",
        onClick: onRetry,
        children: "Tentar novamente",
      }),
    ],
  });
}
function AppShell() {
  const { active, navigate } = useHashRoute();
  const { state: runtime, reload } = useRuntimeInfo();
  const [paletteOpen, setPaletteOpen] = (0, import_react.useState)(false);
  const { reducedMotion } = useTheme();
  const info = runtime.phase === "ready" ? runtime.info : null;
  const helper = runtime.phase === "ready" ? runtime.helper : null;
  const contractVersion =
    runtime.phase === "ready" ? runtime.contractVersion : 0;
  const item = NAVIGATION_BY_ID[active];
  (0, import_react.useEffect)(() => {
    document.title = `${brand.name} — ${item.label}`;
  }, [item.label]);
  (0, import_react.useEffect)(() => {
    document.getElementById("main-content")?.scrollTo({ top: 0 });
  }, [active]);
  (0, import_react.useEffect)(() => {
    const onKeyDown = (event) => {
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
        return;
      }
      if (event.ctrlKey && key === ",") {
        event.preventDefault();
        navigate("settings");
        return;
      }
      if (event.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);
  const handleNavigate = (0, import_react.useCallback)(
    (id) => {
      navigate(id);
      setPaletteOpen(false);
    },
    [navigate],
  );
  let page;
  if (runtime.phase === "error")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuntimeError, {
      code: runtime.code,
      onRetry: () => void reload(),
    });
  else if (active === "home")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardPage, {
      info,
      helper,
      contractVersion,
      onNavigate: handleNavigate,
    });
  else if (active === "optimize")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizePage, {});
  else if (active === "health")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthPage, {
      onNavigate: handleNavigate,
    });
  else if (active === "tools")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolsPage, {});
  else if (active === "network")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NetworkPage, {
      onNavigate: handleNavigate,
    });
  else if (active === "programs")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgramsPage, {});
  else if (active === "drivers")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriversPage, {});
  else if (active === "backup")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackupPage, {
      onNavigate: handleNavigate,
    });
  else if (active === "restore")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RestorePage, {
      onNavigate: handleNavigate,
    });
  else if (active === "games")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GamesPage, {
      onNavigate: handleNavigate,
    });
  else if (active === "vault")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VaultPage, {});
  else if (active === "profile")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfilePage, {});
  else if (active === "customize")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomizePage, {});
  else if (active === "news")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsPage, {
      onNavigate: handleNavigate,
    });
  else if (active === "settings")
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsPage, {
      info,
      helper,
      contractVersion,
    });
  else
    page = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceholderPage, {
      item,
      onNavigate: handleNavigate,
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "relative flex h-screen overflow-hidden",
    "data-testid": "app-shell",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppBackground, {}),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sidebar, {
        activeNav: active,
        onNavigate: handleNavigate,
        info,
        helper,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "relative z-10 flex min-w-0 flex-1 flex-col",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
            activeNav: active,
            info,
            helper,
            onOpenPalette: () => setPaletteOpen(true),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReleaseNotice, {}),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
            className: "min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-3 sm:px-8",
            id: "main-content",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              motion.div,
              {
                initial: reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 8,
                    },
                animate: {
                  opacity: 1,
                  y: 0,
                },
                transition: reducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.22,
                      ease: "easeOut",
                    },
                children: page,
              },
              active,
            ),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandPalette, {
        open: paletteOpen,
        onClose: () => setPaletteOpen(false),
        onNavigate: handleNavigate,
      }),
    ],
  });
}
