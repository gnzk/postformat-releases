// src/renderer/src/lib/phase10.ts
var SMART_STATUS_LABELS = {
  healthy: "Saudável",
  warning: "Atenção",
  critical: "Crítico",
  unknown: "Desconhecido",
};
var PROCESS_IMPACT_LABELS = {
  low: "Baixo",
  medium: "Médio",
  high: "Alto",
  unknown: "Desconhecido",
};
var CLEANUP_LABELS = {
  "user-temp": "Temporários do usuário",
  "windows-temp": "Temporários do Windows",
  "windows-update-cache": "Cache de atualizações",
  "thumbnail-cache": "Cache de miniaturas",
  "delivery-optimization": "Otimização de Entrega",
  "error-dumps": "Relatórios de falhas",
  "recycle-bin": "Lixeira",
  "windows-old": "Windows.old",
  "browser-chrome-cache": "Cache do Chrome",
  "browser-edge-cache": "Cache do Edge",
  "browser-firefox-cache": "Cache do Firefox",
  "browser-brave-cache": "Cache do Brave",
  "browser-opera-cache": "Cache do Opera",
};
var MAINTENANCE_TASK_LABELS = {
  "light-cleanup": "Limpeza leve de temporários com mais de 7 dias",
  "drift-check": "Verificar alterações fora do PostFormat",
  "program-updates": "Verificar atualizações de programas (sem instalar)",
  "health-report": "Gerar relatório de saúde em HTML",
};
var MAINTENANCE_STATUS_LABELS = {
  queued: "Na fila",
  running: "Executando",
  succeeded: "Concluída",
  failed: "Falhou",
  cancelled: "Cancelada",
  partial: "Ação manual necessária",
};
var GAME_POWER_SCHEME_LABELS = {
  balanced: "Equilibrado",
  "high-performance": "Alto desempenho",
  "ultimate-performance": "Desempenho máximo",
  "no-change": "Não alterar",
};
var AUTOMATION_POWER_SCHEME_LABELS = {
  balanced: "Equilibrado",
  "high-performance": "Alto desempenho",
  "power-saver": "Economia de energia",
  "ultimate-performance": "Desempenho máximo",
};
function healthAlertText(alert) {
  const disk =
    typeof alert.params["disk"] === "string" ? alert.params["disk"] : "Disco";
  const percent =
    typeof alert.params["health"] === "number" ? alert.params["health"] : null;
  const freeGb =
    typeof alert.params["freeGb"] === "number" ? alert.params["freeGb"] : null;
  const ramPercent =
    typeof alert.params["percent"] === "number"
      ? alert.params["percent"]
      : null;
  const seconds =
    typeof alert.params["seconds"] === "number"
      ? alert.params["seconds"]
      : null;
  switch (alert.code) {
    case "disk-health-critical":
      return `${disk}: saúde crítica${percent === null ? "" : ` (${percent}%)`}. Faça backup dos dados e verifique o disco.`;
    case "disk-health-warning":
      return `${disk}: saúde em atenção${percent === null ? "" : ` (${percent}%)`}. Acompanhe os indicadores SMART.`;
    case "disk-free-critical":
      return `O disco do sistema tem apenas ${freeGb ?? "?"} GB livres. Libere espaço antes de atualizar o Windows.`;
    case "disk-free-warning":
      return `O disco do sistema tem ${freeGb ?? "?"} GB livres. Considere limpar caches e arquivos temporários.`;
    case "ram-pressure":
      return `A memória está em ${ramPercent ?? "?"}% de uso. Feche processos que não precisar.`;
    case "battery-poor":
      return `A bateria está com ${percent ?? "?"}% da capacidade original. Planeje a substituição.`;
    case "battery-fair":
      return `A bateria está com ${percent ?? "?"}% da capacidade original. Monitore a autonomia.`;
    case "boot-slow":
      return `A última inicialização medida levou ${seconds ?? "?"} s. Isso pode indicar serviços ou disco lentos.`;
    default:
      return alert.messageKey;
  }
}
function maintenanceTaskText(taskId) {
  return MAINTENANCE_TASK_LABELS[taskId];
}
function phase10ErrorText(messageKey) {
  switch (messageKey) {
    case "errors.health.pdfUnsupported":
      return "PDF ainda não é gerado sem uma biblioteca dedicada. Use o relatório HTML.";
    case "errors.processes.listFailed":
      return "Não foi possível listar os processos agora.";
    case "errors.processes.notFound":
      return "O processo já foi encerrado ou não existe mais.";
    case "errors.processes.protected":
      return "Este processo é protegido pelo sistema ou pelo PostFormat.";
    case "errors.processes.terminateFailed":
      return "O Windows recusou encerrar o processo. Tente fechar pelo próprio aplicativo.";
    case "errors.storage.previewExpired":
      return "A prévia de limpeza expirou. Gere uma nova prévia.";
    case "errors.storage.categoryUnavailable":
      return "Essa categoria não pode ser limpa sem elevação nesta versão.";
    case "errors.storage.cleanupFailed":
      return "Nada foi removido; arquivos podem estar em uso ou protegidos.";
    case "errors.storage.analyzeFailed":
      return "Não foi possível analisar o disco do sistema.";
    case "errors.storage.rootNotAllowed":
      return "Escolha uma pasta de dados. Raízes de disco e pastas do Windows não são permitidas.";
    case "errors.storage.scanExpired":
      return "A varredura de duplicados expirou. Faça uma nova varredura.";
    case "errors.storage.fileNotInScan":
      return "Um dos arquivos não pertence à varredura atual.";
    case "errors.storage.pathNotAllowed":
      return "O caminho do arquivo ficou fora da pasta autorizada.";
    case "errors.storage.fileMissing":
      return "Um dos arquivos foi movido ou apagado depois da varredura.";
    case "errors.storage.recycleFailed":
      return "Não foi possível mover um arquivo para a Lixeira.";
    case "errors.uninstaller.appNotFound":
      return "Programa não encontrado na lista instalada.";
    case "errors.uninstaller.protectedApp":
      return "Este programa é protegido ou não tem um ID winget seguro para desinstalação.";
    case "errors.uninstaller.noWingetId":
      return "Este programa não foi reconhecido pelo winget. Use Configurações › Aplicativos no Windows.";
    case "errors.uninstaller.scanExpired":
      return "A varredura de restos expirou. Escaneie novamente.";
    case "errors.uninstaller.itemNotInScan":
      return "Um item selecionado não pertence a esta varredura.";
    case "errors.uninstaller.elevationRequired":
      return "Itens de máquina exigem administrador e não são removidos nesta versão.";
    case "errors.uninstaller.registryBackupFailed":
      return "Não foi possível exportar a chave de registro para backup; nada foi removido.";
    case "errors.uninstaller.registryDeleteFailed":
      return "A chave foi exportada, mas o Windows recusou removê-la.";
    case "errors.uninstaller.recycleFailed":
      return "Não foi possível mover uma pasta de restos para a Lixeira.";
    case "errors.maintenance.alreadyRunning":
      return "Já existe uma manutenção em execução.";
    case "errors.gameBooster.profileNotFound":
      return "Perfil de jogo não encontrado.";
    case "errors.gameBooster.profileExists":
      return "Este jogo já tem um perfil. Edite o perfil existente.";
    case "errors.automation.ruleNotFound":
      return "Regra não encontrada.";
    case "errors.automation.ruleDisabled":
      return "Ative a regra antes de aplicá-la.";
    case "errors.automation.powerSchemeFailed":
      return "O Windows recusou trocar o plano de energia.";
    case "errors.winget.packageNotInstalled":
      return "O winget não confirmou que este programa está instalado.";
    default:
      return messageKey;
  }
}
function automationConditionLabel(type) {
  switch (type) {
    case "game-running":
      return "Jogo em execução";
    case "power-source":
      return "Fonte de energia";
    case "time-window":
      return "Janela de horário";
    case "external-monitor":
      return "Monitor externo";
    case "network-ssid":
      return "Rede Wi-Fi (SSID)";
    default:
      return type;
  }
}
function automationActionLabel(action) {
  switch (action) {
    case "set-power-scheme":
      return "Trocar plano de energia";
    case "set-appearance-theme":
      return "Trocar aparência";
    case "set-optimization-profile":
      return "Sugerir perfil de otimização";
    default:
      return action;
  }
}
