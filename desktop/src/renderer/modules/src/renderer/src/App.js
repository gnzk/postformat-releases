// src/renderer/src/App.tsx
function isOverlayWindow() {
  return new URLSearchParams(window.location.search).get("overlay") === "1";
}
function App() {
  const [splashVisible, setSplashVisible] = (0, import_react.useState)(true);
  const onboardingCompleted = useUiStore((state) => state.onboardingCompleted);
  const [overlay] = (0, import_react.useState)(isOverlayWindow);
  const finishSplash = (0, import_react.useCallback)(() => {
    setSplashVisible(false);
  }, []);
  if (overlay)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeProvider, {
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverlayApp, {}),
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ThemeProvider, {
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MascotProvider, {
        active: !splashVisible,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {}),
          !splashVisible && !onboardingCompleted
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Onboarding, {})
            : null,
        ],
      }),
      splashVisible
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplashScreen, {
            onFinished: finishSplash,
          })
        : null,
    ],
  });
}

class AppRecoveryBoundary extends import_react.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidMount() { window.dispatchEvent(new Event("postformat:ready")); }
  render() {
    if (!this.state.failed) return this.props.children;
    const english = navigator.language.toLowerCase().startsWith("en");
    return import_react.createElement("main", { className: "pf-recovery", role: "alert" },
      import_react.createElement("h1", null, english ? "The interface could not be displayed" : "Não foi possível exibir a interface"),
      import_react.createElement("p", null, english ? "Reload the interface to try again." : "Recarregue a interface para tentar novamente."),
      import_react.createElement("button", { type: "button", onClick: () => window.location.reload() }, english ? "Reload" : "Recarregar")
    );
  }
}
