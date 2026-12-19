// src/renderer/src/pages/NewsPage.tsx
function NewsPage({ onNavigate }) {
  const { recordAchievement } = useMascot();
  const [state, setState] = (0, import_react.useState)({
    view: null,
    changelog: [],
    kills: [],
    loading: true,
    error: null,
  });
  const [refreshing, setRefreshing] = (0, import_react.useState)(false);
  const [notice, setNotice] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    recordAchievement("catalog-viewed");
  }, [recordAchievement]);
  const load = (0, import_react.useCallback)(async () => {
    setState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));
    try {
      const bridge = getBridge();
      const [viewResult, changelogResult, killResult] = await Promise.all([
        bridge.catalog.getView(),
        bridge.catalog.getChangelog(),
        bridge.catalog.getKillSwitches(),
      ]);
      setState({
        view: unwrap(viewResult),
        changelog: unwrap(changelogResult),
        kills: unwrap(killResult),
        loading: false,
        error: null,
      });
    } catch (cause) {
      setState((current) => ({
        ...current,
        loading: false,
        error: friendlyBridgeError(cause),
      }));
    }
  }, []);
  (0, import_react.useEffect)(() => {
    load();
  }, [load]);
  const refresh = async () => {
    setRefreshing(true);
    setNotice(null);
    try {
      const result = unwrap(await getBridge().catalog.refresh());
      if (result.status === "updated")
        setNotice("Catálogo atualizado e aplicado ao motor.");
      else if (result.status === "not-modified")
        setNotice("Nenhuma versão nova encontrada.");
      else if (result.status === "offline")
        setNotice(
          "Sem conexão. O cache verificado ou o embutido continua em uso.",
        );
      else if (result.error?.messageKey === "catalog.notConfigured")
        setNotice(
          "O catálogo local está disponível. A distribuição ainda não configurou a sincronização remota.",
        );
      else
        setNotice(
          "Atualização recusada por segurança. O catálogo atual foi mantido.",
        );
      await load();
    } catch (cause) {
      setNotice(`Falha ao atualizar: ${friendlyBridgeError(cause)}`);
    } finally {
      setRefreshing(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "pf-news-page space-y-5 pb-8",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        className:
          "relative overflow-hidden rounded-token-lg border border-border/70 bg-surface/60 p-6 shadow-token backdrop-blur-2xl sm:p-8",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "pf-hero-glow",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "relative",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "primary",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Newspaper, {
                    className: "h-3 w-3",
                  }),
                  " Catálogo e changelog",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-4 font-display text-4xl font-semibold tracking-tight text-text",
                children: "Novidades",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 max-w-2xl text-sm leading-relaxed text-muted",
                children:
                  "O que mudou no catálogo, de onde ele veio e quais ajustes foram desativados por segurança. Tudo verificável localmente.",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "mt-5 flex flex-wrap gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "primary",
                    size: "md",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      RefreshCw,
                      { className: "h-4 w-4" },
                    ),
                    loading: refreshing,
                    onClick: () => void refresh(),
                    children: "Verificar atualização",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    variant: "ghost",
                    size: "md",
                    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      ArrowLeft,
                      { className: "h-4 w-4" },
                    ),
                    onClick: () => onNavigate("home"),
                    children: "Voltar ao início",
                  }),
                ],
              }),
              notice
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "mt-3 text-xs text-secondary",
                    children: notice,
                  })
                : null,
            ],
          }),
        ],
      }),
      state.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center gap-2 rounded-token border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                className: "h-4 w-4",
                "aria-hidden": "true",
              }),
              state.error,
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "border-b border-border/60 px-5 py-3.5",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className:
                    "flex items-center gap-2 text-xs font-semibold text-text",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, {
                      className: "h-4 w-4 text-primary",
                    }),
                    "Catálogo ativo",
                  ],
                }),
              }),
              state.loading && !state.view
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-3 p-5",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-4 w-1/2",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-3 w-full",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-3 w-2/3",
                      }),
                    ],
                  })
                : state.view
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "space-y-3 px-5 py-4 text-[11px]",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "flex items-center justify-between",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "text-muted",
                                children: "Versão",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "span",
                              {
                                className: "font-mono text-text",
                                children: [
                                  "v",
                                  state.view.payload.catalogVersion,
                                ],
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "flex items-center justify-between",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "text-muted",
                                children: "Origem",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                              tone: "primary",
                              className: "normal-case tracking-normal",
                              children: sourceLabel(state.view.source),
                            }),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "flex items-center justify-between",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "text-muted",
                                children: "Assinatura",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "flex items-center gap-1 font-mono text-text",
                                children: state.view.signatureVerified
                                  ? "verificada"
                                  : "embutida",
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "flex items-center justify-between gap-4",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "text-muted",
                                children: state.view.source === "bundled" ? "Carregado em" : "Atualizado em",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "truncate font-mono text-text",
                                children: formatDateTime(state.view.fetchedAt),
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "flex items-center justify-between",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "text-muted",
                                children: "Tweaks",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "font-mono text-text",
                                children: state.view.payload.tweaks.length,
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "flex items-center justify-between",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "text-muted",
                                children: "Kill switches",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className: "font-mono text-text",
                                children:
                                  state.view.payload.killedTweaks.length,
                              },
                            ),
                          ],
                        }),
                        state.view.signatureKeyId
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "div",
                              {
                                className:
                                  "flex items-center justify-between gap-4",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "span",
                                    {
                                      className: "text-muted",
                                      children: "Chave",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "span",
                                    {
                                      className: "truncate font-mono text-text",
                                      children: state.view.signatureKeyId,
                                    },
                                  ),
                                ],
                              },
                            )
                          : null,
                      ],
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className: "p-5",
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        EmptyState,
                        {
                          icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Newspaper,
                            { className: "h-5 w-5" },
                          ),
                          title: "Catálogo indisponível",
                          description: "Não foi possível ler o catálogo ativo.",
                        },
                      ),
                    }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-8",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center justify-between border-b border-border/60 px-5 py-3.5",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 text-xs font-semibold text-text",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
                        className: "h-4 w-4 text-primary",
                      }),
                      "Changelog",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "neutral",
                    className: "normal-case tracking-normal",
                    children: [state.changelog.length, " versões"],
                  }),
                ],
              }),
              state.loading
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "space-y-3 p-5",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-16 w-full",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                        className: "h-16 w-full",
                      }),
                    ],
                  })
                : state.changelog.length > 0
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className: "divide-y divide-border/50",
                      children: state.changelog.map((entry) =>
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          "article",
                          {
                            className: "px-5 py-4",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "div",
                                {
                                  className:
                                    "flex flex-wrap items-center justify-between gap-2",
                                  children: /* @__PURE__ */ (0,
                                  import_jsx_runtime.jsxs)("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)(Badge, {
                                        tone: "primary",
                                        className:
                                          "normal-case tracking-normal",
                                        children: ["v", entry.catalogVersion],
                                      }),
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsx)("span", {
                                        className:
                                          "font-mono text-[10px] text-muted",
                                        children: formatDateTime(
                                          entry.releasedAt,
                                        ),
                                      }),
                                    ],
                                  }),
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "ul",
                                {
                                  className: "mt-2 space-y-1.5",
                                  children: entry.changes.map((change, index) =>
                                    /* @__PURE__ */ (0,
                                    import_jsx_runtime.jsxs)(
                                      "li",
                                      {
                                        className:
                                          "flex gap-2 text-[11px] leading-relaxed text-muted",
                                        children: [
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("span", {
                                            className:
                                              "mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary",
                                          }),
                                          change.text["pt-BR"],
                                        ],
                                      },
                                      index,
                                    ),
                                  ),
                                },
                              ),
                            ],
                          },
                          `${entry.catalogVersion}-${entry.releasedAt}`,
                        ),
                      ),
                    })
                  : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                      className: "p-5",
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        EmptyState,
                        {
                          icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            BookOpen,
                            { className: "h-5 w-5" },
                          ),
                          title: "Sem changelog",
                          description:
                            "O catálogo ativo ainda não publicou novidades.",
                        },
                      ),
                    }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-12",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center justify-between border-b border-border/60 px-5 py-3.5",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 text-xs font-semibold text-text",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
                        className: "h-4 w-4 text-warning",
                      }),
                      "Kill switches assinados",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: state.kills.length > 0 ? "warning" : "success",
                    className: "normal-case tracking-normal",
                    children:
                      state.kills.length > 0
                        ? `${state.kills.length} ativos`
                        : "nenhum",
                  }),
                ],
              }),
              state.kills.length > 0
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "grid gap-3 p-5 sm:grid-cols-2",
                    children: state.kills.map((kill) =>
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                        "div",
                        {
                          className:
                            "rounded-token border border-warning/25 bg-warning/10 p-4",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className:
                                "font-mono text-[10px] uppercase tracking-[0.14em] text-warning",
                              children: kill.tweakId,
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                              className:
                                "mt-2 text-xs leading-relaxed text-text",
                              children: kill.reason["pt-BR"],
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                              className: "mt-2 text-[10px] text-muted",
                              children: [
                                "Desativado em ",
                                formatDateTime(kill.killedAt),
                                ". Nenhum ajuste é aplicado automaticamente.",
                              ],
                            }),
                          ],
                        },
                        kill.tweakId,
                      ),
                    ),
                  })
                : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "p-5",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-xs text-muted",
                      children:
                        "Nenhum tweak foi desativado remotamente. O motor continua usando o catálogo ativo.",
                    }),
                  }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
        eyebrow: "Segurança",
        title: "O catálogo não executa scripts.",
        description:
          "Somente dados declarativos passam pela validação. Assinatura inválida, rollback ou operação não suportada mantêm o catálogo anterior.",
      }),
    ],
  });
}
