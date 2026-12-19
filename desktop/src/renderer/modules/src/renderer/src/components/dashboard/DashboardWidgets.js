// src/renderer/src/components/dashboard/DashboardWidgets.tsx
var scoreComponentLabels = {
  cpu: "CPU",
  memory: "Memória",
  storage: "Armazenamento",
  "free-space": "Espaço livre",
  gpu: "GPU",
  display: "Monitor",
  tweaks: "Ajustes",
  "background-load": "Processos",
  "services-load": "Serviços",
};
var historyActionLabels = {
  apply: "Aplicação",
  revert: "Reversão",
  "undo-batch": "Desfazer lote",
  "undo-all": "Desfazer tudo",
};
function WidgetEmpty({ icon, title, description, action }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex h-full flex-col items-center justify-center gap-2 text-center",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className:
          "grid h-9 w-9 place-items-center rounded-token-sm border border-border/70 bg-elevated/60 text-primary",
        children: icon,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "text-[11px] font-semibold text-text",
        children: title,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "max-w-[28ch] text-[10px] leading-relaxed text-muted",
        children: description,
      }),
      action,
    ],
  });
}
function InfoRow({ label, value, icon }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex items-center justify-between gap-3 py-0.5",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className: "flex shrink-0 items-center gap-1.5 text-[10px] text-muted",
        children: [icon, label],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className:
          "min-w-0 truncate text-right font-mono text-[10px] text-text",
        title: value,
        children: value,
      }),
    ],
  });
}
function ScoreWidget({ context }) {
  const { data, onReload } = context;
  if (data.loading && !data.score)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "flex flex-col items-center gap-3",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-24 w-24 rounded-full",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "text-[10px] text-muted",
          children: "Calculando pontuação…",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "w-full space-y-2",
          children: Array.from({ length: 3 }, (_, index) =>
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              Skeleton,
              { className: "h-2 w-full" },
              index,
            ),
          ),
        }),
      ],
    });
  if (!data.score)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WidgetEmpty, {
      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
        className: "h-4 w-4",
      }),
      title: "Pontuação indisponível",
      description: "Não foi possível ler o estado do Windows agora.",
      action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        onClick: () => void onReload(),
        children: "Tentar novamente",
      }),
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex flex-col items-center gap-2",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRing, {
        value: data.score.score,
        size: 96,
        stroke: 8,
        label: "de 100",
        caption: scoreBandLabel(data.score.band),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "text-center text-[10px] leading-relaxed text-muted",
        children: "Heurística transparente. Não é uma promessa de FPS.",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "w-full space-y-1.5",
        children: data.score.components.slice(0, 3).map((component) =>
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              className: "flex items-center gap-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "w-16 truncate text-[9px] text-muted",
                  children: scoreComponentLabels[component.id] ?? component.id,
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className:
                    "h-1.5 flex-1 overflow-hidden rounded-full bg-elevated",
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "h-full rounded-full bg-gradient-to-r from-primary to-secondary",
                    style: { width: `${component.score}%` },
                  }),
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "w-6 text-right font-mono text-[9px] text-text",
                  children: component.score,
                }),
              ],
            },
            component.id,
          ),
        ),
      }),
    ],
  });
}
function HardwareWidget({ context }) {
  const { data, onReload } = context;
  if (data.loading && !data.hardware)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "space-y-2.5",
      children: Array.from({ length: 6 }, (_, index) =>
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          Skeleton,
          { className: "h-2.5 w-full" },
          index,
        ),
      ),
    });
  if (!data.hardware)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WidgetEmpty, {
      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, {
        className: "h-4 w-4",
      }),
      title: "Hardware ainda não detectado",
      description: "Leitura local, sem serial, UUID, hostname ou IP.",
      action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        onClick: () => void onReload(true),
        children: "Detectar agora",
      }),
    });
  const { hardware } = data;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-0.5",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
        label: "CPU",
        value: hardware.cpu.name,
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, {
          className: "h-3 w-3",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
        label: "Núcleos",
        value: `${hardware.cpu.physicalCores} físicos · ${hardware.cpu.logicalThreads} threads`,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
        label: "GPU",
        value:
          hardware.gpus.map((gpu) => gpu.name).join(" · ") || "Não detectada",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
          className: "h-3 w-3",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
        label: "Memória",
        value: `${formatNumber(hardware.memory.totalMb / 1024)} GB${hardware.memory.speedMhz ? ` · ${hardware.memory.speedMhz} MHz` : ""}`,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
        label: "Disco",
        value: `${hardware.systemDisk.kind.toUpperCase()} · ${formatNumber(hardware.systemDisk.sizeGb)} GB`,
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
          className: "h-3 w-3",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
        label: "Windows",
        value: `${hardware.os.version} · build ${hardware.os.build}${hardware.os.ubr ? `.${hardware.os.ubr}` : ""}`,
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
          className: "h-3 w-3",
        }),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
        label: "Monitores",
        value: `${hardware.monitors.length} · ${Math.round(hardware.monitors[0]?.refreshHz ?? 0)} Hz`,
      }),
    ],
  });
}
function PingWidget({ context }) {
  const { data, onRunLatency } = context;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex h-full flex-col",
    children: [
      data.latency
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "font-mono text-[9px] uppercase tracking-[0.16em] text-muted",
                children: "média geral",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className:
                  "mt-0.5 font-display text-2xl font-semibold text-text",
                children:
                  data.latency.averageMs !== null
                    ? `${formatNumber(data.latency.averageMs)} ms`
                    : "—",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "mt-2 grid grid-cols-2 gap-1.5 text-center",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "rounded-token-sm bg-elevated/40 px-2 py-1",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "font-mono text-[8px] uppercase text-muted",
                        children: "jitter",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "font-mono text-[10px] text-text",
                        children:
                          data.latency.jitterMs !== null
                            ? `${formatNumber(data.latency.jitterMs)} ms`
                            : "—",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "rounded-token-sm bg-elevated/40 px-2 py-1",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "font-mono text-[8px] uppercase text-muted",
                        children: "perda",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                        className: "font-mono text-[10px] text-text",
                        children: [formatNumber(data.latency.lossPercent), "%"],
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-2 text-[9px] text-muted",
                children: [
                  formatDateTime(data.latency.finishedAt),
                  " · gateway oculto",
                ],
              }),
            ],
          })
        : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex flex-1 flex-col items-center justify-center gap-2 text-center",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, {
                className: "h-4 w-4 text-primary",
                "aria-hidden": "true",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[11px] font-semibold text-text",
                children: "Nenhum teste de latência",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-[10px] text-muted",
                children: "Mede gateway e Cloudflare, sem expor seu IP.",
              }),
            ],
          }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        className: "mt-2 w-full",
        variant: "secondary",
        loading: data.testingLatency,
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
          className: "h-3.5 w-3.5",
        }),
        onClick: () => void onRunLatency(),
        children: "Testar latência",
      }),
    ],
  });
}
function CatalogWidget({ context }) {
  const { data, onRefreshCatalog } = context;
  const [notice, setNotice] = (0, import_react.useState)(null);
  const handleRefresh = async () => {
    const result = await onRefreshCatalog();
    if (!result) {
      setNotice("Não foi possível consultar o catálogo.");
      return;
    }
    if (result.status === "updated")
      setNotice(`Atualizado para v${result.catalogVersion}.`);
    else if (result.status === "not-modified")
      setNotice("O catálogo já está atualizado.");
    else if (result.status === "offline")
      setNotice("Sem conexão. O cache verificado continua ativo.");
    else if (result.error?.messageKey === "catalog.notConfigured")
      setNotice("Catálogo remoto não configurado. Usando o embutido.");
    else setNotice("Atualização recusada. O catálogo atual foi mantido.");
  };
  if (!data.catalog)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-2",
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
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex h-full flex-col",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex items-center justify-between",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "primary",
            className: "normal-case tracking-normal",
            children: ["v", data.catalog.payload.catalogVersion],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "font-mono text-[9px] uppercase tracking-[0.12em] text-muted",
            children: sourceLabel(data.catalog.source),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-2 flex-1 space-y-0.5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
            label: "Assinatura",
            value: data.catalog.signatureVerified ? "verificada" : "embutida",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
              className: "h-3 w-3",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
            label: "Tweaks",
            value: `${data.catalog.payload.tweaks.length} disponíveis`,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
            label: "Kill switches",
            value: `${data.catalog.payload.killedTweaks.length} ativos`,
          }),
        ],
      }),
      notice
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-1 text-[9px] text-secondary",
            children: notice,
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        variant: "ghost",
        className: "mt-1 w-full",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
          className: "h-3 w-3",
        }),
        loading: data.refreshingCatalog,
        onClick: () => void handleRefresh(),
        children: "Atualizar catálogo",
      }),
    ],
  });
}
function ActivityWidget({ context }) {
  const { data, onNavigate } = context;
  if (data.history.length === 0)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WidgetEmpty, {
      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
        className: "h-4 w-4",
      }),
      title: "Nenhuma alteração registrada",
      description: "Aplicações e reversões aparecem aqui com data e resultado.",
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "-my-1 divide-y divide-border/50",
    children: [
      data.history.slice(0, 4).map((entry) =>
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            className: "flex items-center gap-2.5 py-1.5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: cn(
                  "grid h-6 w-6 shrink-0 place-items-center rounded-token-sm border",
                  entry.status === "succeeded"
                    ? "border-success/30 bg-success/10 text-success"
                    : entry.status === "failed"
                      ? "border-danger/30 bg-danger/10 text-danger"
                      : "border-warning/30 bg-warning/10 text-warning",
                ),
                children:
                  entry.status === "succeeded"
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
                        className: "h-3 w-3",
                        "aria-hidden": "true",
                      })
                    : entry.status === "failed"
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
                          className: "h-3 w-3",
                          "aria-hidden": "true",
                        })
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
                          className: "h-3 w-3",
                          "aria-hidden": "true",
                        }),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "min-w-0 flex-1",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                    className: "truncate text-[10px] font-medium text-text",
                    children: [
                      historyActionLabels[entry.action] ?? entry.action,
                      " · ",
                      entry.tweakIds.length,
                      " ajuste",
                      entry.tweakIds.length === 1 ? "" : "s",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[9px] text-muted",
                    children: formatDateTime(entry.createdAt),
                  }),
                ],
              }),
            ],
          },
          entry.id,
        ),
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
        type: "button",
        onClick: () => onNavigate("optimize"),
        className:
          "flex w-full items-center gap-1 pt-2 text-[10px] text-primary hover:text-text",
        children: [
          "Ver histórico completo",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
            className: "h-3 w-3",
          }),
        ],
      }),
    ],
  });
}
function ShortcutsWidget({ context }) {
  const { onNavigate } = context;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "grid h-full grid-cols-2 gap-1.5",
    children: [
      {
        id: "optimize",
        label: "Otimizar",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
          className: "h-3.5 w-3.5",
        }),
      },
      {
        id: "backup",
        label: "Backup",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
          className: "h-3.5 w-3.5",
        }),
      },
      {
        id: "health",
        label: "Saúde",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, {
          className: "h-3.5 w-3.5",
        }),
      },
      {
        id: "customize",
        label: "Personalizar",
        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
          className: "h-3.5 w-3.5",
        }),
      },
    ].map((shortcut) =>
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          onClick: () => onNavigate(shortcut.id),
          className:
            "group flex items-center gap-2 rounded-token-sm border border-border/60 bg-elevated/30 px-2.5 py-2 text-left text-[10px] font-medium text-text transition-colors hover:border-primary/30 hover:bg-primary/10",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              className: "text-primary",
              children: shortcut.icon,
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              className: "flex-1 truncate",
              children: shortcut.label,
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
              className:
                "h-2.5 w-2.5 text-muted/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
            }),
          ],
        },
        shortcut.id,
      ),
    ),
  });
}
function ClockWidget({ context }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex h-full flex-col justify-center",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className:
          "font-display text-2xl font-semibold tracking-tight text-text",
        children: formatClock(context.now),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-0.5 text-[10px] text-muted",
        children: formatDate(context.now),
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-2 flex items-center gap-1.5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "h-1.5 w-1.5 rounded-full bg-success",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "font-mono text-[9px] uppercase tracking-[0.14em] text-muted",
            children: "hora local",
          }),
        ],
      }),
    ],
  });
}
function HealthWidget({ context }) {
  const capabilities = context.data.hardware?.capabilities;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex h-full flex-col",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex-1 space-y-0.5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
            label: "Secure Boot",
            value:
              capabilities?.secureBootEnabled === null ||
              capabilities === void 0
                ? "não verificado"
                : capabilities.secureBootEnabled
                  ? "habilitado"
                  : "desabilitado",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
              className: "h-3 w-3",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoRow, {
            label: "Bateria",
            value: capabilities
              ? capabilities.batteryPresent
                ? "presente"
                : "ausente"
              : "—",
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className:
          "mt-2 rounded-token-sm border border-dashed border-border/70 bg-elevated/20 px-2 py-1.5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className:
              "flex items-center gap-1 text-[9px] font-medium text-text",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, {
                className: "h-3 w-3 text-primary",
              }),
              " Diagnóstico completo na Fase 10",
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-0.5 text-[9px] leading-relaxed text-muted",
            children:
              "Temperatura, bateria e relatório ainda não fazem parte desta fase.",
          }),
        ],
      }),
    ],
  });
}
function LastBackupWidget() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WidgetEmpty, {
    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
      className: "h-4 w-4",
    }),
    title: "Backup ainda não configurado",
    description:
      "A Fase 9 adiciona backup incremental com hash e restauração verificável.",
  });
}
function GameStatusWidget() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WidgetEmpty, {
    icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, {
      className: "h-4 w-4",
    }),
    title: "Nenhum jogo monitorado",
    description:
      "O Game Booster e os perfis por jogo chegam na Fase 9. Nada é aplicado automaticamente.",
  });
}
function NotesWidget() {
  const quickNote = useUiStore((state) => state.quickNote);
  const setQuickNote = useUiStore((state) => state.setQuickNote);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex h-full flex-col",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
        value: quickNote,
        onChange: (event) => setQuickNote(event.target.value),
        placeholder: "Anote algo rápido…",
        maxLength: 2e3,
        "aria-label": "Notas rápidas",
        className:
          "min-h-0 flex-1 resize-none rounded-token-sm border border-border/60 bg-elevated/25 p-2 text-[11px] leading-relaxed text-text placeholder:text-muted/70 focus:border-primary/40 focus:outline-none",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "mt-1 flex items-center gap-1 text-[9px] text-muted",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
            className: "h-3 w-3",
          }),
          " salvo apenas neste computador",
        ],
      }),
    ],
  });
}
function MascotWidget() {
  const mascot = useMascot();
  const customization = mascot.state?.customization;
  const unlocked = mascot.achievements.filter(
    (entry) => entry.progress !== null,
  );
  const unseen = unlocked.filter((entry) => !entry.progress?.seen).length;
  const xp = unlocked.reduce((sum, entry) => sum + entry.definition.xp, 0);
  const level = levelForXp(xp);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex h-full min-h-0 flex-col items-center justify-center gap-1.5 text-center",
    "data-testid": "mascot-widget",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faisca, {
        state: unseen > 0 ? "celebrating" : "happy",
        color: customization?.color ?? "#8B5CF6",
        accessories: customization?.equippedAccessories ?? [],
        size: 92,
        animated: !mascot.loading,
        label: customization?.name ?? "Faísca",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "font-display text-sm font-semibold text-text",
        children: customization?.name ?? "Faísca",
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "text-[9px] text-muted",
        children: [
          "Nível ",
          level,
          " · ",
          unlocked.length,
          "/",
          mascot.achievements.length,
          " conquistas",
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-0.5 flex items-center gap-1",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "primary",
            className: "normal-case tracking-normal",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
                className: "h-3 w-3",
              }),
              " ",
              xp,
              " XP",
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "ghost",
            className: "h-6 px-2 text-[8px]",
            onClick: () => mascot.openPanel("achievements"),
            children: "Ver painel",
          }),
        ],
      }),
    ],
  });
}
function CatalogFallbackWidget() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "flex h-full items-center justify-center",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Newspaper, {
      className: "h-5 w-5 text-primary",
      "aria-hidden": "true",
    }),
  });
}
function DashboardWidgetContent({ type, context }) {
  switch (type) {
    case "score":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreWidget, {
        context,
      });
    case "hardware":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardwareWidget, {
        context,
      });
    case "ping":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PingWidget, {
        context,
      });
    case "catalog":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogWidget, {
        context,
      });
    case "applied-tweaks":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActivityWidget, {
        context,
      });
    case "shortcuts":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortcutsWidget, {
        context,
      });
    case "clock":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClockWidget, {
        context,
      });
    case "health":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthWidget, {
        context,
      });
    case "last-backup":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LastBackupWidget, {});
    case "game-status":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameStatusWidget, {});
    case "notes":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesWidget, {});
    case "mascot":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MascotWidget, {});
    default:
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        CatalogFallbackWidget,
        {},
      );
  }
}
function WidgetIcon({ type }) {
  switch (type) {
    case "score":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
        className: "h-3.5 w-3.5",
      });
    case "hardware":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, {
        className: "h-3.5 w-3.5",
      });
    case "ping":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, {
        className: "h-3.5 w-3.5",
      });
    case "catalog":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Newspaper, {
        className: "h-3.5 w-3.5",
      });
    case "applied-tweaks":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
        className: "h-3.5 w-3.5",
      });
    case "shortcuts":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
        className: "h-3.5 w-3.5",
      });
    case "clock":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, {
        className: "h-3.5 w-3.5",
      });
    case "health":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, {
        className: "h-3.5 w-3.5",
      });
    case "last-backup":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
        className: "h-3.5 w-3.5",
      });
    case "game-status":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, {
        className: "h-3.5 w-3.5",
      });
    case "notes":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
        className: "h-3.5 w-3.5",
      });
    case "mascot":
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
        className: "h-3.5 w-3.5",
      });
    default:
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
        className: "h-3.5 w-3.5",
      });
  }
}
