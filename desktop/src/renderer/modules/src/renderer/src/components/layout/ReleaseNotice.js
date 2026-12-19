// src/renderer/src/components/layout/ReleaseNotice.tsx
var DISMISS_KEY = "postformat.release.dismissed";
function readDismissed() {
  try {
    return window.localStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
}
function ReleaseNotice() {
  const { data, openDownload } = useReleaseNotice();
  const [dismissed, setDismissed] = (0, import_react.useState)(readDismissed);
  const status = data.status;
  if (
    !status ||
    status.phase !== "available" ||
    !status.latestVersion ||
    dismissed === status.latestVersion
  )
    return null;
  const dismiss = () => {
    setDismissed(status.latestVersion);
    try {
      window.localStorage.setItem(DISMISS_KEY, status.latestVersion ?? "");
    } catch {}
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "mx-6 mb-1 flex flex-wrap items-center gap-3 rounded-token border border-primary/30 bg-primary/10 px-4 py-2.5 text-[10px] text-text sm:mx-8",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className:
          "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/20 text-primary",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
          className: "h-3.5 w-3.5",
          "aria-hidden": "true",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "min-w-0 flex-1 leading-relaxed",
        "data-testid": "release-notice",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className: "font-semibold",
            children: ["Nova versão ", status.latestVersion, " disponível."],
          }),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className: "text-muted",
            children: [
              status.title ?? "Há uma atualização no site oficial.",
              " Abra o site para baixar.",
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        variant: "primary",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorDown, {
          className: "h-3.5 w-3.5",
        }),
        onClick: () => void openDownload(),
        disabled: data.busy,
        "data-testid": "release-download",
        children: "Baixar no site",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
        type: "button",
        onClick: dismiss,
        "aria-label": "Dispensar aviso de nova versão",
        className: "text-muted transition-colors hover:text-text",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
          className: "h-3.5 w-3.5",
        }),
      }),
      data.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "w-full text-danger",
            children: data.error,
          })
        : null,
    ],
  });
}
