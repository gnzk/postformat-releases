// src/renderer/src/pages/DashboardPage.tsx
function useNow() {
  const [now, setNow] = (0, import_react.useState)(
    () => /* @__PURE__ */ new Date(),
  );
  (0, import_react.useEffect)(() => {
    const timer = window.setInterval(
      () => setNow(/* @__PURE__ */ new Date()),
      3e4,
    );
    return () => window.clearInterval(timer);
  }, []);
  return now;
}
function RuntimeStat({ label, value, testId, icon, tone = "neutral" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className:
      "flex min-w-0 items-center gap-3 rounded-token-sm border border-border/60 bg-elevated/30 px-3 py-2.5",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className:
          "grid h-8 w-8 shrink-0 place-items-center rounded-token-sm border border-border/60 bg-surface/60 text-primary",
        children: icon,
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className: "min-w-0",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className:
              "block truncate font-mono text-[9px] uppercase tracking-[0.16em] text-muted",
            children: label,
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: cn(
              "mt-0.5 block truncate font-mono text-[11px]",
              tone === "success"
                ? "text-success"
                : tone === "warning"
                  ? "text-warning"
                  : tone === "danger"
                    ? "text-danger"
                    : "text-text",
            ),
            "data-testid": testId,
            children: value,
          }),
        ],
      }),
    ],
  });
}

const quickSections = [
  ['optimize','Otimizações','ajustes desempenho segurança'],
  ['health','Saúde do computador','diagnóstico sensores temperatura'],
  ['backup','Backup','cópia arquivos recuperação'],
  ['restore','Restauração','recuperar checklist'],
  ['games','Jogos','gaming perfis overlay'],
  ['network','Rede','internet latência ping'],
  ['programs','Programas','aplicativos instalação atualização'],
  ['drivers','Drivers','dispositivos hardware'],
  ['tools','Ferramentas','manutenção utilitários'],
  ['settings','Configurações','preferências idioma']
];
function QuickAccess({onNavigate}) {
  const h = import_react.createElement;
  const [query,setQuery] = (0,import_react.useState)('');
  const [pins,setPins] = (0,import_react.useState)(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem('pf.quickPins') || 'null');
      return Array.isArray(saved) ? saved.filter(id=>quickSections.some(x=>x[0]===id)) : ['health','backup','games'];
    } catch { return ['health','backup','games']; }
  });
  const toggle = id => {
    const next=pins.includes(id) ? pins.filter(x=>x!==id) : [...pins,id];
    setPins(next);
    try { localStorage.setItem('pf.quickPins',JSON.stringify(next)); } catch {}
  };
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const matches = quickSections.filter(([id,label,terms])=>query
    ? normalize(label+' '+terms).includes(normalize(query.trim()))
    : pins.includes(id));
  return h('section',{className:'pf-quick', 'aria-label':'Acesso rápido'},
    h('h2',null,'Acesso rápido'),
    h('label',null,'Pesquisar ferramentas',
      h('input',{type:'search',value:query,placeholder:'Ex. backup, rede ou jogos',onChange:e=>setQuery(e.target.value)})),
    h('div',{className:'pf-quick-grid'},...matches.map(([id,label])=>
      h('div',{className:'pf-quick-item',key:id},
        h('button',{type:'button',onClick:()=>onNavigate(id)},label),
        h('button',{type:'button',className:'pf-pin','aria-label':(pins.includes(id)?'Remover favorito ':'Favoritar ')+label,
          'aria-pressed':pins.includes(id),onClick:()=>toggle(id)},pins.includes(id)?'★':'☆')
      )
    )),
    matches.length ? null : h('p',{role:'status'},query?'Nenhuma ferramenta encontrada.':'Pesquise uma ferramenta para adicioná-la aos favoritos.')
  );
}

function DashboardPage({ info, helper, contractVersion, onNavigate }) {
  const { data, reload, refreshCatalog, runLatencyTest } = useDashboardData();
  const now = useNow();
  const dashboard = useUiStore((state) => state.dashboard);
  const setDashboardEditable = useUiStore(
    (state) => state.setDashboardEditable,
  );
  const moveDashboardWidget = useUiStore((state) => state.moveDashboardWidget);
  const removeDashboardWidget = useUiStore(
    (state) => state.removeDashboardWidget,
  );
  const context = {
    data,
    now,
    onNavigate,
    onReload: reload,
    onRunLatency: runLatencyTest,
    onRefreshCatalog: refreshCatalog,
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "pf-dashboard space-y-5 pb-8",
    children: [

      data.error
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center justify-between gap-3 rounded-token border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "h-4 w-4",
                    "aria-hidden": "true",
                  }),
                  "Falha ao carregar dados: ",
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                    className: "font-mono",
                    children: data.error,
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => void reload(),
                children: "Tentar novamente",
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        className:
          "pf-dashboard-hero relative overflow-hidden rounded-token-lg border border-border/70 bg-surface/60 p-6 shadow-token backdrop-blur-2xl sm:p-8",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "pf-hero-glow",
            "aria-hidden": "true",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "relative grid gap-7 lg:grid-cols-[1fr_280px] lg:items-end",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                    tone: "primary",
                    className: "normal-case tracking-normal",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
                        className: "h-3 w-3",
                      }),
                      "Visão geral",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
                    className:
                      "mt-4 font-display text-4xl font-semibold tracking-tight text-text sm:text-5xl",
                    children: "Seu computador, sob controle",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className:
                      "mt-2 max-w-xl text-sm leading-relaxed text-muted",
                    children: "Acompanhe o estado do sistema, revise recomendações e acesse suas ferramentas em um só lugar.",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-5 flex flex-wrap gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "primary",
                        size: "md",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Sparkles,
                          { className: "h-4 w-4" },
                        ),
                        onClick: () => onNavigate("optimize"),
                        children: "Revisar otimização",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "secondary",
                        size: "md",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          RefreshCw,
                          { className: "h-4 w-4" },
                        ),
                        loading: data.refreshingHardware,
                        onClick: () => void reload(true),
                        children: "Atualizar diagnóstico",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                        variant: "ghost",
                        size: "md",
                        icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          Palette,
                          { className: "h-4 w-4" },
                        ),
                        onClick: () => onNavigate("customize"),
                        children: "Personalizar",
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "rounded-token border border-border/60 bg-elevated/35 p-4 backdrop-blur-xl",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className:
                      "flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        CalendarDays,
                        {
                          className: "h-3 w-3 text-primary",
                          "aria-hidden": "true",
                        },
                      ),
                      "Agora",
                    ],
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className:
                      "mt-2 font-display text-3xl font-semibold tracking-tight text-text",
                    children: formatClock(now),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "mt-1 text-[11px] text-muted",
                    children: formatDate(now),
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "mt-3 flex flex-wrap gap-1.5",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
                        tone: "success",
                        className: "normal-case tracking-normal",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                            className: "h-1.5 w-1.5 rounded-full bg-success",
                            "aria-hidden": "true",
                          }),
                          " Local",
                        ],
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                        tone: "neutral",
                        className: "normal-case tracking-normal",
                        children: info?.isPackaged
                          ? "Empacotado"
                          : "Desenvolvimento",
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, import_jsx_runtime.jsx)(QuickAccess, { onNavigate }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
        "aria-label": "Estado do aplicativo",
        className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuntimeStat, {
            label: "Conexão local",
            value: info ? "Conectado" : "Conectando…",
            testId: "bridge-status",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
              className: "h-4 w-4",
            }),
            tone: info ? "success" : "warning",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuntimeStat, {
            label: "Aplicativo",
            value: info ? `v${info.version}` : "—",
            testId: "app-version",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
              className: "h-4 w-4",
            }),
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuntimeStat, {
            label: "Helper elevado",
            value: helper ? helperStateLabel(helper.state) : "Verificando…",
            testId: "helper-status",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
              className: "h-4 w-4",
            }),
            tone:
              helper?.state === "error"
                ? "danger"
                : helper?.state === "ready"
                  ? "success"
                  : "neutral",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuntimeStat, {
            label: "Contrato IPC",
            value: `v${contractVersion}`,
            testId: "ipc-contract-version",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Network, {
              className: "h-4 w-4",
            }),
          }),
        ],
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
        eyebrow: "Painel",
        title: "Seus indicadores",
        description:
          "Acompanhe seus cartões e organize o painel como preferir.",
        action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "flex items-center gap-2",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              variant: dashboard.editable ? "primary" : "secondary",
              size: "sm",
              icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
                className: "h-3.5 w-3.5",
              }),
              "data-testid": "dashboard-edit-toggle",
              onClick: () => setDashboardEditable(!dashboard.editable),
              children: dashboard.editable
                ? "Concluir edição"
                : "Editar widgets",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              variant: "ghost",
              size: "sm",
              icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
                className: "h-3.5 w-3.5",
              }),
              onClick: () => onNavigate("customize"),
              children: "Personalizar",
            }),
          ],
        }),
      }),
      dashboard.editable
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "flex items-center gap-2 rounded-token border border-primary/25 bg-primary/10 px-3 py-2 text-[11px] text-primary",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
                className: "h-3.5 w-3.5 shrink-0",
                "aria-hidden": "true",
              }),
              "Modo edição: arraste pela alça, use as setas do teclado ou remova com o X. Widgets não aplicam nada ao Windows.",
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardGrid, {
        layout: dashboard.layout,
        editable: dashboard.editable,
        context,
        onMove: moveDashboardWidget,
        onRemove: removeDashboardWidget,
        onCustomize: () => onNavigate("customize"),
      }),
    ],
  });
}
