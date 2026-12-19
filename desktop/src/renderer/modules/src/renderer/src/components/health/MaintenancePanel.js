// src/renderer/src/components/health/MaintenancePanel.tsx
var DAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];
function toggleTask(current, task) {
  return current.includes(task)
    ? current.filter((entry) => entry !== task)
    : [...current, task];
}
function MaintenancePanel({
  schedule,
  lastRun,
  saving,
  running,
  onSave,
  onRun,
}) {
  const [draft, setDraft] = (0, import_react.useState)(schedule);
  const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    setDraft(schedule);
  }, [schedule]);
  if (!draft)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
      className: "p-5",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "flex items-center gap-2",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, {
              className: "h-4 w-4 text-primary",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "text-xs font-semibold text-text",
              children: "Manutenção agendada",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-2 text-[10px] text-muted",
          children:
            "Carregando a agenda local. Nenhuma tarefa é executada sem a agenda habilitada.",
        }),
      ],
    });
  const update = (patch) => {
    setDraft({
      ...draft,
      ...patch,
    });
  };
  const handleRun = async () => {
    setConfirmOpen(false);
    await onRun();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    import_jsx_runtime.Fragment,
    {
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "grid gap-4 lg:grid-cols-12",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
              className: "lg:col-span-7",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className:
                    "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, {
                      className: "h-4 w-4 text-primary",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-xs font-semibold text-text",
                      children: "Agenda de manutenção",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                      tone: draft.enabled ? "success" : "neutral",
                      className: "ml-auto normal-case tracking-normal",
                      children: draft.enabled ? "ativa" : "desligada",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className: "space-y-4 p-4",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                      className:
                        "flex items-start gap-3 rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                          type: "checkbox",
                          checked: draft.enabled,
                          onChange: (event) =>
                            update({ enabled: event.target.checked }),
                          className:
                            "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                          "data-testid": "maintenance-enabled",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "block text-[11px] font-medium text-text",
                                children: "Executar manutenção agendada",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "mt-0.5 block text-[9px] leading-relaxed text-muted",
                                children:
                                  "Só roda com o PostFormat aberto. Durante um jogo com “pausar manutenção”, a agenda é adiada. Atualizações de programas apenas são verificadas, nunca instaladas sozinhas.",
                              },
                            ),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "grid gap-3 sm:grid-cols-3",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                          className: "block",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                children: "Frequência",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                              "select",
                              {
                                value: draft.frequency,
                                onChange: (event) =>
                                  update({ frequency: event.target.value }),
                                className:
                                  "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "option",
                                    {
                                      value: "daily",
                                      children: "Diária",
                                    },
                                  ),
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "option",
                                    {
                                      value: "weekly",
                                      children: "Semanal",
                                    },
                                  ),
                                ],
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                          className: "block",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                children: "Dia",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "select",
                              {
                                value: draft.dayOfWeek ?? 1,
                                disabled: draft.frequency === "daily",
                                onChange: (event) =>
                                  update({
                                    dayOfWeek: Number(event.target.value),
                                  }),
                                className:
                                  "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none disabled:opacity-50",
                                children: DAYS.map((day, index) =>
                                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                    "option",
                                    {
                                      value: index,
                                      children: day,
                                    },
                                    day,
                                  ),
                                ),
                              },
                            ),
                          ],
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                          className: "block",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "span",
                              {
                                className:
                                  "mb-1 block text-[9px] uppercase tracking-[0.14em] text-muted",
                                children: "Horário",
                              },
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              "input",
                              {
                                type: "time",
                                value: draft.time,
                                onChange: (event) =>
                                  update({ time: event.target.value }),
                                className:
                                  "h-9 w-full rounded-token-sm border border-border/70 bg-elevated/35 px-2 text-[11px] text-text outline-none",
                              },
                            ),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                          className:
                            "text-[9px] uppercase tracking-[0.14em] text-muted",
                          children: "Tarefas aprovadas",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                          className: "mt-2 space-y-2",
                          children: MaintenanceTaskIdSchema.options.map(
                            (task) =>
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "label",
                                {
                                  className:
                                    "flex items-start gap-2 rounded-token-sm border border-border/50 px-3 py-2",
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "input",
                                      {
                                        type: "checkbox",
                                        checked: draft.tasks.includes(task),
                                        onChange: () =>
                                          update({
                                            tasks: toggleTask(
                                              draft.tasks,
                                              task,
                                            ),
                                          }),
                                        className:
                                          "mt-0.5 accent-[rgb(var(--pf-primary-rgb))]",
                                      },
                                    ),
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "span",
                                      {
                                        className:
                                          "text-[10px] leading-relaxed text-text",
                                        children: MAINTENANCE_TASK_LABELS[task],
                                      },
                                    ),
                                  ],
                                },
                                task,
                              ),
                          ),
                        }),
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
                      className:
                        "flex items-center gap-2 text-[10px] text-text",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
                          type: "checkbox",
                          checked: draft.notifyOnFinish,
                          onChange: (event) =>
                            update({ notifyOnFinish: event.target.checked }),
                          className: "accent-[rgb(var(--pf-primary-rgb))]",
                        }),
                        "Mostrar notificação do Windows ao terminar",
                      ],
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                      className: "flex flex-wrap gap-2",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                          size: "sm",
                          variant: "primary",
                          icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Save,
                            { className: "h-3.5 w-3.5" },
                          ),
                          loading: saving,
                          disabled: draft.tasks.length === 0,
                          onClick: () =>
                            void onSave({
                              ...draft,
                              schemaVersion: 1,
                              onlyApprovedSafeActions: true,
                              updatedAt:
                                /* @__PURE__ */ new Date().toISOString(),
                            }),
                          "data-testid": "maintenance-save",
                          children: "Salvar agenda",
                        }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                          size: "sm",
                          variant: "secondary",
                          icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            Play,
                            { className: "h-3.5 w-3.5" },
                          ),
                          loading: running,
                          onClick: () => setConfirmOpen(true),
                          "data-testid": "maintenance-run-now",
                          children: "Executar agora",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
              className: "lg:col-span-5",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                  className:
                    "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                      className: "h-4 w-4 text-success",
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                      className: "text-xs font-semibold text-text",
                      children: "Última execução",
                    }),
                  ],
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: "p-4",
                  children:
                    lastRun === null
                      ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                          className: "text-[10px] leading-relaxed text-muted",
                          children:
                            "Nenhuma manutenção foi executada ainda. A agenda nunca aplica tweaks novos: só executa tarefas marcadas como seguras.",
                        })
                      : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                          className: "space-y-3",
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                              className: "text-[9px] text-muted",
                              children: [
                                formatDateTime(lastRun.startedAt),
                                " → ",
                                formatDateTime(lastRun.finishedAt),
                              ],
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                              className: "space-y-2",
                              children: lastRun.tasks.map((task) =>
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "div",
                                  {
                                    className:
                                      "rounded-token-sm border border-border/60 bg-elevated/20 px-2.5 py-2",
                                    children: [
                                      /* @__PURE__ */ (0,
                                      import_jsx_runtime.jsxs)("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("span", {
                                            className:
                                              "min-w-0 flex-1 text-[10px] text-text",
                                            children: maintenanceTaskText(
                                              task.taskId,
                                            ),
                                          }),
                                          /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)(Badge, {
                                            tone:
                                              task.status === "succeeded"
                                                ? "success"
                                                : task.status === "failed"
                                                  ? "danger"
                                                  : "warning",
                                            className:
                                              "normal-case tracking-normal",
                                            children:
                                              MAINTENANCE_STATUS_LABELS[
                                                task.status
                                              ] ?? task.status,
                                          }),
                                        ],
                                      }),
                                      task.status === "partial" ||
                                      task.status === "failed"
                                        ? /* @__PURE__ */ (0,
                                          import_jsx_runtime.jsx)("p", {
                                            className:
                                              "mt-1 text-[9px] leading-relaxed text-warning",
                                            children:
                                              task.status === "partial"
                                                ? "As atualizações encontradas exigem confirmação em Programas."
                                                : task.error?.messageKey,
                                          })
                                        : null,
                                    ],
                                  },
                                  task.taskId,
                                ),
                              ),
                            }),
                            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                              className: "text-[9px] text-muted",
                              children: [
                                "Notificação do Windows: ",
                                lastRun.notificationShown
                                  ? "exibida"
                                  : "não exibida",
                                ".",
                              ],
                            }),
                          ],
                        }),
                }),
              ],
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
          open: confirmOpen,
          title: "Executar manutenção agora?",
          description:
            "As tarefas da agenda serão executadas neste momento, sem esperar o horário.",
          confirmLabel: "Executar tarefas",
          loading: running,
          acknowledgement:
            "Entendo que a limpeza leve apaga temporários com mais de 7 dias e que atualizações apenas serão verificadas, não instaladas.",
          onCancel: () => setConfirmOpen(false),
          onConfirm: () => void handleRun(),
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
            className: "space-y-1 text-[10px] text-muted",
            children: draft.tasks.map((task) =>
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "li",
                { children: ["· ", MAINTENANCE_TASK_LABELS[task]] },
                task,
              ),
            ),
          }),
        }),
      ],
    },
  );
}
