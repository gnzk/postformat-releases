// src/renderer/src/pages/HealthPage.tsx
var TABS$3 = [
  {
    id: "overview",
    label: "Visão geral",
    icon: Activity,
  },
  {
    id: "bluescreens",
    label: "Telas azuis",
    icon: FileWarning,
  },
  {
    id: "maintenance",
    label: "Manutenção",
    icon: CalendarClock,
  },
];
function causeText(key) {
  switch (key) {
    case "health.bluescreen.cause.driver":
      return "Driver ou software de baixo nível";
    case "health.bluescreen.cause.memory":
      return "Memória RAM ou acesso inválido";
    case "health.bluescreen.cause.power":
      return "Energia, suspensão ou driver de energia";
    case "health.bluescreen.cause.hardware":
      return "Hardware ou firmware";
    case "health.bluescreen.cause.thermal":
      return "Temperatura ou instabilidade térmica";
    case "health.bluescreen.cause.storage":
      return "Armazenamento ou sistema de arquivos";
    default:
      return "Causa não determinada";
  }
}
function Bluescreens({ events }) {
  if (events.length === 0)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileWarning, {
        className: "h-5 w-5",
      }),
      title: "Nenhuma tela azul encontrada",
      description:
        "A busca é local, somente leitura, no log de eventos do Windows e em C:\\\\Windows\\\\Minidump. O conteúdo dos dumps não é enviado para lugar nenhum.",
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "space-y-2",
    children: events.map((event) =>
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        Card,
        {
          className: "p-4",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "flex flex-wrap items-center gap-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                  className: "font-mono text-[10px] text-text",
                  children: formatDateTime(event.timestamp),
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                  tone: "danger",
                  className: "normal-case tracking-normal",
                  children:
                    event.source === "minidump" ? "minidump" : "log de eventos",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "ml-auto font-mono text-[10px] text-danger",
                  children: event.bugCheckCode ?? "código não exposto",
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "mt-2 text-[11px] font-medium text-text",
              children: event.bugCheckName ?? "Nome do bugcheck não disponível",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className: "mt-2 flex flex-wrap gap-1",
              children: event.likelyCauseKeys.map((cause) =>
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "span",
                  {
                    className:
                      "rounded-full border border-warning/30 bg-warning/10 px-2 py-0.5 text-[9px] text-warning",
                    children: causeText(cause),
                  },
                  cause,
                ),
              ),
            }),
            event.dumpFileName
              ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "mt-2 font-mono text-[8px] text-muted",
                  children: ["Dump: ", event.dumpFileName],
                })
              : null,
          ],
        },
        `${event.timestamp}-${event.dumpFileName ?? event.bugCheckCode ?? "event"}`,
      ),
    ),
  });
}
function HealthPage({ onNavigate }) {
  const { recordAchievement, react } = useMascot();
  const [tab, setTab] = (0, import_react.useState)("overview");
  const data = useHealthData();
  const alerted = (0, import_react.useRef)(false);
  (0, import_react.useEffect)(() => {
    recordAchievement("health-viewed");
  }, [recordAchievement]);
  (0, import_react.useEffect)(() => {
    if (!alerted.current && (data.overview?.alerts.length ?? 0) > 0) {
      alerted.current = true;
      react("health-alert");
    }
  }, [data.overview?.alerts.length, react]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4 pb-8",
    "data-testid": "health-page",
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
                children: "Central de saúde",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                className:
                  "mt-1 font-display text-3xl font-semibold tracking-tight text-text",
                children: "Saúde do PC",
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 max-w-2xl text-sm text-muted",
                children:
                  "Diagnóstico local e somente leitura: SMART, bateria, inicialização, telas azuis e manutenção segura. Sensores indisponíveis aparecem como indisponíveis, nunca inventados.",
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
                  " sem telemetria",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                tone: "info",
                className: "normal-case tracking-normal",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, {
                    className: "h-3 w-3",
                  }),
                  " leitura real",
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
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "mt-0.5 h-4 w-4 shrink-0",
                  }),
                  " ",
                  data.error,
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
                type: "button",
                "aria-label": "Fechar erro",
                onClick: data.clearError,
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
                  className: "h-3.5 w-3.5",
                }),
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className:
          "flex flex-wrap gap-1 rounded-token border border-border/70 bg-surface/55 p-1",
        "data-testid": "health-tabs",
        children: TABS$3.map((entry) => {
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
              onClick: () => setTab(entry.id),
              "data-testid": `health-tab-${entry.id}`,
              children: entry.label,
            },
            entry.id,
          );
        }),
      }),
      tab === "overview"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthOverview, {
            overview: data.overview,
            loading: data.loading,
            generatingReport: data.generatingReport,
            report: data.report,
            onRefresh: () => void data.refresh(),
            onGenerateReport: () => void data.generateReport(),
            onNavigate,
          })
        : null,
      tab === "bluescreens"
        ? data.loading
          ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "space-y-2",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                  className: "h-24",
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
                  className: "h-24",
                }),
              ],
            })
          : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bluescreens, {
              events: data.bluescreens,
            })
        : null,
      tab === "maintenance"
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaintenancePanel, {
            schedule: data.schedule,
            lastRun: data.lastRun,
            saving: data.savingSchedule,
            running: data.runningMaintenance,
            onSave: data.saveSchedule,
            onRun: async () => {
              const result = await data.runMaintenance();
              if (result) recordAchievement("maintenance-run");
              return result;
            },
          })
        : null,
    ],
  });
}
