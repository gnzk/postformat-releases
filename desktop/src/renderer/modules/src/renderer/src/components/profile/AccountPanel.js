// src/renderer/src/components/profile/AccountPanel.tsx
function AccountPanel({ profile }) {
  const { data } = profile;
  const [displayName, setDisplayName] = (0, import_react.useState)("");
  const [localOpen, setLocalOpen] = (0, import_react.useState)(false);
  const session = data.session;
  const discordUnavailable =
    data.configuration && !data.configuration.discordAvailable;
  const portableUnavailable =
    data.configuration?.messageKey === "auth.config.portableUnavailable";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "grid gap-4 lg:grid-cols-12",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
        className: "p-4 lg:col-span-7",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap items-center gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {
                className: "h-4 w-4 text-primary",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-xs font-semibold text-text",
                children: "Conta e sessão",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: session ? "success" : "neutral",
                className: "ml-auto normal-case tracking-normal",
                children: authModeLabel(session?.mode ?? null),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className:
              "mt-4 rounded-token-sm border border-border/60 bg-elevated/20 p-3",
            children: session
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  import_jsx_runtime.Fragment,
                  {
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-[11px] font-medium text-text",
                        children: session.user?.displayName ?? "Modo convidado",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "mt-0.5 text-[9px] text-muted",
                        children:
                          session.mode === "discord"
                            ? "Sessão autenticada no Supabase. Tokens ficam cifrados no main e nunca no renderer."
                            : session.mode === "local"
                              ? "Sessão local neste computador. Não há nuvem sem Discord."
                              : "Sessão temporária desta execução; não persiste ao fechar.",
                      }),
                      session.expiresAt
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "mt-1 font-mono text-[8px] text-muted",
                            children: [
                              "expira em ",
                              new Date(session.expiresAt).toLocaleString(
                                "pt-BR",
                              ),
                            ],
                          })
                        : null,
                    ],
                  },
                )
              : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "text-[10px] leading-relaxed text-muted",
                  children:
                    "Nenhuma sessão. Você pode continuar localmente, como convidado, ou entrar com Discord quando o provider estiver configurado.",
                }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "mt-4 grid gap-2 sm:grid-cols-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "primary",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, {
                  className: "h-3.5 w-3.5",
                }),
                disabled:
                  !data.configuration ||
                  profile.data.busy ||
                  Boolean(data.discordFlowId) ||
                  Boolean(discordUnavailable),
                loading: Boolean(data.discordFlowId),
                onClick: () => void profile.startDiscord(),
                "data-testid": "auth-discord-login",
                children: "Entrar com Discord",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "secondary",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {
                  className: "h-3.5 w-3.5",
                }),
                onClick: () => setLocalOpen((value) => !value),
                "data-testid": "auth-local-login-toggle",
                children: "Entrar localmente",
              }),
            ],
          }),
          localOpen
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "mt-2 flex flex-wrap gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                    value: displayName,
                    onChange: (event) => setDisplayName(event.target.value),
                    placeholder: "Seu nome neste PC",
                    maxLength: 60,
                    "aria-label": "Nome da conta local",
                    className:
                      "h-9 min-w-[180px] flex-1 rounded-token-sm border border-border/70 bg-elevated/35 px-3 text-[11px] text-text outline-none",
                    "data-testid": "auth-local-name",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "secondary",
                    disabled: profile.data.busy || !displayName.trim(),
                    onClick: () => void profile.continueLocal(displayName),
                    "data-testid": "auth-local-login",
                    children: "Entrar",
                  }),
                ],
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "mt-3 flex flex-wrap gap-2",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                size: "sm",
                variant: "ghost",
                icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRoundX, {
                  className: "h-3.5 w-3.5",
                }),
                disabled: profile.data.busy,
                onClick: () => void profile.continueAsGuest(),
                "data-testid": "auth-guest",
                children: "Continuar como convidado",
              }),
              session
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "ghost",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
                      className: "h-3.5 w-3.5",
                    }),
                    disabled: profile.data.busy,
                    onClick: () => void profile.logout(),
                    "data-testid": "auth-logout",
                    children: "Sair",
                  })
                : null,
              data.discordFlowId
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    size: "sm",
                    variant: "ghost",
                    disabled: profile.data.busy,
                    onClick: () => void profile.cancelDiscord(),
                    children: "Cancelar login Discord",
                  })
                : null,
            ],
          }),
          data.discordFlowId
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className:
                  "mt-3 rounded-token-sm border border-info/30 bg-info/10 px-3 py-2 text-[9px] leading-relaxed text-info",
                children: [
                  "Conclua a autorização no navegador. Esta janela verifica o retorno a cada poucos segundos; o callback usa o protocolo ",
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "font-mono",
                    children: "postformat://",
                  }),
                  ".",
                ],
              })
            : null,
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "space-y-4 lg:col-span-5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                    className: "h-4 w-4 text-success",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Privacidade da conta",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children:
                  "O renderer recebe apenas ID, nome e avatar públicos do usuário. Access token, refresh token, service_role e a frase E2EE nunca cruzam o IPC.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[9px] leading-relaxed text-muted",
                children:
                  "Nuvem e login Discord dependem de configuração oficial no Supabase. Sem isso, a sessão local e o modo convidado continuam funcionando offline.",
              }),
            ],
          }),
          discordUnavailable
            ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-start gap-2 rounded-token border border-warning/30 bg-warning/10 px-3 py-2.5 text-[10px] leading-relaxed text-warning",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "mt-0.5 h-3.5 w-3.5 shrink-0",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "min-w-0 flex-1",
                    children: portableUnavailable
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          import_jsx_runtime.Fragment,
                          {
                            children:
                              "A versão portátil não registra o protocolo de retorno do OAuth e, por isso, não conclui o login Discord. Use a versão instalada ou continue em modo local.",
                          },
                        )
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          import_jsx_runtime.Fragment,
                          {
                            children: [
                              "Discord ainda não habilitado no Supabase. Configure o provider Discord e autorize o redirect ",
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "span",
                                {
                                  className: "font-mono",
                                  children: "postformat://auth/callback",
                                },
                              ),
                              " no painel do Supabase. Nenhum client secret é armazenado no app.",
                              data.configuration?.messageKey
                                ? ` (${phase12ErrorText(data.configuration.messageKey)})`
                                : "",
                            ],
                          },
                        ),
                  }),
                ],
              })
            : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, {
                    className: "h-4 w-4 text-info",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Nuvem",
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[10px] leading-relaxed text-muted",
                children: data.configuration?.cloudAvailable
                  ? "Disponível para uma sessão Discord. O perfil sobe apenas como envelope AES-256-GCM cifrado no app."
                  : "Indisponível até o Discord/Supabase estarem configurados. Nenhum dado sai deste PC.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                tone: data.cloud?.configured ? "success" : "neutral",
                className: "mt-2 normal-case tracking-normal",
                children: data.cloud?.configured
                  ? "configurada"
                  : "não configurada",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
