// src/renderer/src/pages/ProfilePage.tsx
var TABS$2 = [
  {
    id: "account",
    label: "Conta",
    icon: UserRound,
  },
  {
    id: "profiles",
    label: "Perfis",
    icon: UsersRound,
  },
  {
    id: "security",
    label: "Segurança",
    icon: ShieldCheck,
  },
  {
    id: "cloud",
    label: "Nuvem",
    icon: Cloud,
  },
  {
    id: "data",
    label: "Dados",
    icon: Database,
  },
];
function ProfilePage() {
  const profile = useProfileData();
  const { data } = profile;
  const [tab, setTab] = (0, import_react.useState)("account");
  const appliedKey = (0, import_react.useRef)(null);
  const setPreset = useUiStore((state) => state.setPreset);
  const setSidebarCompact = useUiStore((state) => state.setSidebarCompact);
  const setAnimatedBackground = useUiStore(
    (state) => state.setAnimatedBackground,
  );
  const setMotionPreference = useUiStore((state) => state.setMotionPreference);
  const applyProfile = (0, import_react.useCallback)(
    (active) => {
      setPreset(active.appearance.theme.presetId);
      setSidebarCompact(active.appearance.layout.sidebarCompact);
      setAnimatedBackground(active.appearance.background.kind === "animated");
      setMotionPreference(
        active.appearance.accessibility.motionPreference === "reduce"
          ? "reduced"
          : active.appearance.accessibility.motionPreference === "full"
            ? "full"
            : "system",
      );
    },
    [setAnimatedBackground, setMotionPreference, setPreset, setSidebarCompact],
  );
  (0, import_react.useEffect)(() => {
    if (!data.active) return;
    const key = `${data.active.id}:${data.active.updatedAt}`;
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    applyProfile(data.active);
  }, [applyProfile, data.active]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-28",
    "data-testid": "profile-page",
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
                children: "Conta, perfis e nuvem",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Meu perfil",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Perfis locais cifrados, sessão opcional via Discord, trava por PIN/frase-senha, importação/exportação e sincronização E2EE. Nada aqui aplica tweaks ou formata o PC.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "success",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                    className: "h-3 w-3",
                  }),
                  " AES-256-GCM",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "info",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, {
                    className: "h-3 w-3",
                  }),
                  " tokens só no main",
                ],
              }),
            ],
          }),
        ],
      }),
      data.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-start justify-between gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-2.5 text-[11px] text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-start gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                    className: "mt-0.5 h-4 w-4 shrink-0",
                  }),
                  " ",
                  data.error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar erro",
                onClick: profile.clearError,
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      data.notice
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-start justify-between gap-2 rounded-token border border-success/30 bg-success/10 px-4 py-2.5 text-[11px] text-success",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                children: data.notice,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar aviso",
                onClick: profile.clearNotice,
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "flex flex-wrap items-center gap-3 p-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0 flex-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[9px] uppercase tracking-[0.16em] text-muted",
                children: "Perfil ativo",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 text-sm font-semibold text-text",
                children:
                  data.active?.name ??
                  (data.security?.locked ? "Perfil bloqueado" : "Carregando…"),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-0.5 text-[9px] text-muted",
                children: data.active
                  ? `${data.active.owner.provider === "discord" ? "Discord" : "Local"} · ${data.active.optimizationProfileId} · ${data.active.appearance.theme.presetId}`
                  : "Desbloqueie na aba Segurança para acessar o perfil.",
              }),
            ],
          }),
          data.security?.pinEnabled
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: data.security.locked ? "warning" : "success",
                className: "normal-case tracking-normal",
                children: data.security.locked
                  ? "bloqueado"
                  : `auto-lock ${data.security.autoLockMinutes} min`,
              })
            : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: "neutral",
                className: "normal-case tracking-normal",
                children: "DPAPI sem trava",
              }),
          data.security?.locked
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "secondary",
                onClick: () => setTab("security"),
                children: "Desbloquear",
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className:
          "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/55 p-1",
        "data-testid": "profile-tabs",
        children: TABS$2.map((entry) => {
          const Icon = entry.icon;
          const selected = tab === entry.id;
          return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            Button,
            {
              size: "sm",
              variant: selected ? "primary" : "ghost",
              className: cn(
                "h-8 rounded-token-sm px-3 text-[10px]",
                !selected && "text-muted",
              ),
              icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
                className: "h-3.5 w-3.5",
              }),
              onClick: () => {
                setTab(entry.id);
                document.getElementById("main-content")?.scrollTo({ top: 0 });
              },
              "data-testid": `profile-tab-${entry.id}`,
              children: entry.label,
            },
            entry.id,
          );
        }),
      }),
      tab === "account"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountPanel, { profile })
        : null,
      tab === "profiles"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileListPanel, {
            profile,
            onApplyProfile: applyProfile,
          })
        : null,
      tab === "security"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecurityPanel, {
            profile,
            onApplyProfile: applyProfile,
          })
        : null,
      tab === "cloud"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudPanel, { profile })
        : null,
      tab === "data"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataPanel, { profile })
        : null,
    ],
  });
}
