// src/renderer/src/lib/optimize.ts
/**
 * Helpers puros da tela Otimizar. Centralizam rótulos honestos e filtros para
 * que os componentes não inventem textos nem dupliquem regras.
 */
var TWEAK_CATEGORY_ORDER = Object.freeze([
  "privacy",
  "debloat",
  "performance",
  "gaming",
  "input",
  "network",
  "storage",
  "startup",
  "services",
  "interface",
]);
var CATEGORY_META = Object.freeze({
  privacy: {
    label: "Privacidade",
    description:
      "Reduz telemetria, coleta e sugestões sem desligar a segurança do Windows.",
  },
  debloat: {
    label: "Debloat",
    description:
      "Desativa inicialização e sobreposições de apps, sem apagar pacotes.",
  },
  performance: {
    label: "Desempenho",
    description:
      "Plano de energia, resposta do sistema e ajustes de baixo nível reversíveis.",
  },
  gaming: {
    label: "Jogos",
    description:
      "Game Mode, Game DVR e HAGS quando o hardware realmente suporta.",
  },
  input: {
    label: "Input",
    description:
      "Mouse, teclado e fila de dados. Mudanças pequenas e reversíveis.",
  },
  network: {
    label: "Rede",
    description: "DNS por provedor, Nagle e propriedades expostas pelo driver.",
  },
  storage: {
    label: "Armazenamento",
    description:
      "Hibernação e espaço em disco. Nenhuma limpeza destrutiva é automática.",
  },
  startup: {
    label: "Inicialização",
    description:
      "Itens de inicialização do usuário, sem apagar arquivos ou valores Run.",
  },
  services: {
    label: "Serviços",
    description: "Somente serviços não essenciais da allowlist testada.",
  },
  interface: {
    label: "Interface",
    description: "Ajustes visuais do Windows estritamente manuais.",
  },
});
var EFFECT_META = Object.freeze({
  high: {
    label: "Efeito alto",
    description:
      "Mudança perceptível no uso diário, quando compatível com o hardware.",
    tone: "success",
  },
  small: {
    label: "Efeito pequeno",
    description: "Ganho discreto ou específico. Não espere mágica.",
    tone: "info",
  },
  questionable: {
    label: "Efeito duvidoso",
    description:
      "Há debate sobre o ganho real. Aplicado apenas por escolha explícita.",
    tone: "warning",
  },
});
var RISK_META = Object.freeze({
  safe: {
    label: "Seguro",
    description:
      "Reversível e sem dependência de comportamento sensível do Windows.",
    tone: "success",
  },
  moderate: {
    label: "Moderado",
    description:
      "Pode alterar comportamento do sistema. Leia o que ganha e perde.",
    tone: "warning",
  },
  advanced: {
    label: "Avançado",
    description: "Exige aceite extra. Nunca é aplicado automaticamente.",
    tone: "danger",
  },
});
var OPERATION_LABELS = Object.freeze({
  registrySet: "Registro",
  registryDelete: "Registro (remover valor)",
  registryDeleteKey: "Registro (remover chave)",
  serviceStartType: "Serviço",
  scheduledTaskState: "Tarefa agendada",
  appxRemove: "Pacote Appx",
  powercfgSetting: "Energia",
  powercfgScheme: "Plano de energia",
  powercfgHibernate: "Hibernação",
  netAdapterProperty: "Adaptador de rede",
  tcpInterfaceSetting: "TCP",
  netAdapterPowerManagement: "Energia do adaptador",
  dnsServers: "DNS",
  fileCleanup: "Limpeza de arquivos",
  startupItemState: "Inicialização",
});
function localizedText(value, fallback = "—") {
  if (!value) return fallback;
  return value["pt-BR"] || value.en || fallback;
}
function tweakStatusLabel(status) {
  switch (status) {
    case "applied":
      return "Aplicado";
    case "not-applied":
      return "Não aplicado";
    case "partial":
      return "Parcial";
    case "not-supported":
      return "Incompatível";
    case "unknown":
      return "Estado desconhecido";
    default:
      return status;
  }
}
function tweakStatusTone(status) {
  switch (status) {
    case "applied":
      return "success";
    case "partial":
      return "warning";
    case "not-supported":
      return "danger";
    case "unknown":
      return "warning";
    default:
      return "neutral";
  }
}
function riskBadgeTone(risk) {
  return RISK_META[risk].tone;
}
function normalizeSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}
var EMPTY_TWEAK_FILTERS = Object.freeze({
  query: "",
  category: "all",
  status: "all",
  risk: "all",
  effect: "all",
});
function matchesStatus(status, filter) {
  if (filter === "all") return true;
  if (filter === "unsupported") return status === "not-supported";
  return status === filter;
}
function tweakMatchesSearch(view, normalizedQuery) {
  if (!normalizedQuery) return true;
  const { definition } = view;
  return normalizeSearchText(
    [
      definition.id,
      localizedText(definition.name),
      localizedText(definition.summary),
      localizedText(definition.description.whatItDoes),
      localizedText(definition.description.gains),
      localizedText(definition.description.loses),
      CATEGORY_META[definition.category].label,
      ...definition.tags,
    ]
      .join(" ")
      .toLowerCase(),
  ).includes(normalizedQuery);
}
function filterTweaks(views, filters) {
  const normalizedQuery = normalizeSearchText(filters.query);
  return views.filter((view) => {
    if (
      filters.category !== "all" &&
      view.definition.category !== filters.category
    )
      return false;
    if (!matchesStatus(view.status, filters.status)) return false;
    if (filters.risk !== "all" && view.definition.risk !== filters.risk)
      return false;
    if (filters.effect !== "all" && view.definition.effect !== filters.effect)
      return false;
    return tweakMatchesSearch(view, normalizedQuery);
  });
}
function countTweaksByCategory(views) {
  const counts = Object.fromEntries(
    TWEAK_CATEGORY_ORDER.map((category) => [category, 0]),
  );
  for (const view of views) counts[view.definition.category] += 1;
  return counts;
}
function countByStatus(views) {
  let applied = 0;
  let partial = 0;
  let available = 0;
  let unsupported = 0;
  for (const view of views)
    if (view.status === "applied") applied += 1;
    else if (view.status === "partial") partial += 1;
    else if (!view.compatibility.supported) unsupported += 1;
    else available += 1;
  return {
    applied,
    partial,
    available,
    unsupported,
  };
}
function isTweakSelectable(view) {
  if (view.killSwitch) return false;
  if (!view.compatibility.supported) return false;
  return (
    view.status !== "applied" &&
    view.status !== "unknown" &&
    view.status !== "not-supported"
  );
}
function hasAdvancedRisk(views, tweakIds) {
  const selected = new Set(tweakIds);
  return views.some(
    (view) =>
      selected.has(view.definition.id) && view.definition.risk === "advanced",
  );
}
function selectedTweakViews(views, tweakIds) {
  const selected = new Set(tweakIds);
  return views.filter((view) => selected.has(view.definition.id));
}
function requiresRestartFor(views, tweakIds) {
  return selectedTweakViews(views, tweakIds).some(
    (view) => view.definition.requiresRestart,
  );
}
var ISSUE_LABELS = {
  "windows-version": "Versão do Windows incompatível.",
  build: "Build do Windows fora do intervalo suportado.",
  edition: "Edição do Windows incompatível.",
  "device-type": "Tipo de PC incompatível (notebook/desktop).",
  "disk-type": "Tipo de disco do sistema incompatível.",
  "gpu-vendor": "Fabricante de GPU incompatível.",
  requirement: "Requisito de hardware ausente.",
  "kill-switch": "Desativado pelo kill switch do catálogo.",
  "catalog-unknown": "Tweak desconhecido no catálogo ativo.",
  "state-unknown": "O estado atual não pôde ser lido com segurança.",
  "unsupported-operation": "Operação ainda não executável nesta versão.",
  "not-restorable": "O estado atual não permite restauração fiel.",
  "security-blocked": "Bloqueado pela central de segurança do PostFormat.",
};
function compatibilityIssueText(issue) {
  return ISSUE_LABELS[issue.code] ?? issue.messageKey;
}
function compatibilityIssuesText(issues) {
  const messages = issues.map(compatibilityIssueText);
  return [...new Set(messages)];
}
function recommendationReasonText(reason) {
  switch (reason.code) {
    case "profile-match":
      return "Recomendado para este perfil.";
    case "risk-notice":
      return `Risco ${RISK_META[reason.params["risk"] ?? "safe"]?.label.toLowerCase() ?? "moderado"}: revise o que ganha e perde.`;
    case "already-applied":
      return "Já está aplicado.";
    case "partial":
      return "Aplicação parcial detectada; reaplicar pode completar.";
    default:
      return reason.messageKey;
  }
}
function planExclusionText(exclusion) {
  switch (exclusion.messageKey) {
    case "tweaks.recommendation.incompatible":
      return "Incompatível com este PC.";
    case "tweaks.recommendation.stateUnknown":
      return "Estado desconhecido; não entra no plano.";
    case "tweaks.recommendation.irreversibleExcluded":
      return "Irreversível; fora do Modo Inteligente.";
    case "tweaks.recommendation.riskAboveProfile":
      return "Risco acima do teto deste perfil.";
    case "tweaks.recommendation.advancedNeedsOptIn":
      return "Avançado: exige aceite manual na aba de ajustes.";
    default:
      return exclusion.messageKey;
  }
}
function planWarningText(warning) {
  switch (warning.messageKey) {
    case "tweaks.recommendation.advancedExcludedWarning":
      return `${String(warning.params["count"] ?? "")} ajuste(s) avançado(s) ficaram fora do plano. Aplique manualmente com aceite.`;
    case "tweaks.recommendation.nothingSelected":
      return "Nada novo para aplicar neste perfil.";
    case "tweaks.recommendation.restartRequired":
      return "Alguns ajustes selecionados exigem reiniciar o PC para concluir.";
    case "tweaks.recommendation.laptopPowerWarning":
      return "Este é um notebook: ajustes de energia podem reduzir a autonomia.";
    default:
      return warning.messageKey;
  }
}
function profileRiskCeilingLabel(risk) {
  return `Risco máximo: ${RISK_META[risk].label.toLowerCase()}`;
}
function batchStepMessageText(messageKey) {
  if (!messageKey) return null;
  switch (messageKey) {
    case "tweaks.batch.applied":
      return "Aplicado.";
    case "tweaks.batch.alreadyApplied":
      return "Já estava aplicado; nada a mudar.";
    case "tweaks.batch.planned":
      return "Planejado na simulação.";
    case "tweaks.batch.reverted":
      return "Valor original restaurado.";
    case "tweaks.batch.skippedAfterFailure":
      return "Ignorado após a falha do lote.";
    case "tweaks.batch.unsupportedSelection":
      return "Ignorado: seleção incompatível.";
    default:
      return messageKey;
  }
}
function restorePointPlanLabel(plan) {
  switch (plan) {
    case "will-attempt":
      return "Um ponto de restauração será tentado (o Windows limita a um por 24 h).";
    case "recently-created":
      return "Já existe um ponto de restauração recente; o Windows pode pular a criação.";
    case "disabled-by-user":
      return "Sem ponto de restauração nesta aplicação. Snapshots e recuperação continuam sendo gerados.";
  }
}
