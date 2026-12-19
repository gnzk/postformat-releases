// src/renderer/src/lib/phase9.ts
/** Perfil local temporário até a Fase 12. Não representa conta/nuvem. */
var LOCAL_PROFILE_ID = "00000000-0000-4000-8000-000000000001";
var PROGRAM_CATEGORY_LABELS = Object.freeze({
  gaming: "Jogos",
  development: "Desenvolvimento",
  office: "Escritório",
  creator: "Criação",
  student: "Estudante",
  utilities: "Utilitários",
  browsers: "Navegadores",
  media: "Mídia",
  communication: "Comunicação",
  security: "Segurança",
  other: "Outros",
});
Object.freeze({
  gamer: "Gamer",
  developer: "Programador",
  office: "Escritório",
  creator: "Criador de conteúdo",
  student: "Estudante",
});
var BACKUP_PRESET_LABELS = Object.freeze({
  quick: {
    name: "Rápido",
    description: "Arquivos escolhidos, saves e configurações leves.",
  },
  full: {
    name: "Completo",
    description: "Tudo o que você selecionar, incluindo saves e configurações.",
  },
  games: {
    name: "Só jogos",
    description:
      "Saves dos jogos selecionados. Adicione pastas manualmente se precisar.",
  },
  custom: {
    name: "Personalizado",
    description: "Você escolhe pastas, arquivos, saves e opções.",
  },
});
var WINGET_JOB_STATUS_LABELS = Object.freeze({
  queued: "Na fila",
  running: "Instalando",
  succeeded: "Instalado",
  failed: "Falhou",
  skipped: "Ignorado",
  cancelled: "Cancelado",
});
var PERIPHERAL_CATEGORY_LABELS = Object.freeze({
  mouse: "Mouse",
  keyboard: "Teclado",
  headset: "Áudio / headset",
  controller: "Controle",
  gpu: "GPU",
  audio: "Áudio",
  storage: "Armazenamento",
  other: "Outros",
});
var GAME_LAUNCHER_LABELS = Object.freeze({
  steam: "Steam",
  epic: "Epic Games",
  gog: "GOG",
  battlenet: "Battle.net",
  xbox: "Xbox",
  manual: "Manual",
  other: "Outro",
});
var VAULT_TYPE_LABELS = Object.freeze({
  note: "Nota",
  license: "Licença",
  account: "Conta",
  "recovery-code": "Código de recuperação",
});
var BACKUP_VERIFICATION_LABELS = Object.freeze({
  "not-run": "Não verificado",
  sample: "Amostra verificada",
  full: "Verificação completa",
  failed: "Falhou",
  missing: "Arquivos ausentes",
});
var RESTORE_STEPS = Object.freeze([
  {
    id: "welcome",
    label: "Boas-vindas",
    description: "Confira o plano e comece a restauração guiada.",
  },
  {
    id: "windows-update",
    label: "Windows Update",
    description: "Verifique o winget e siga a orientação do Windows Update.",
  },
  {
    id: "programs",
    label: "Programas",
    description: "Instale os programas selecionados do catálogo oficial.",
  },
  {
    id: "drivers",
    label: "Drivers e periféricos",
    description: "Abra páginas oficiais ou inicie instalações winget.",
  },
  {
    id: "files",
    label: "Arquivos e saves",
    description: "Restaure backups para uma pasta nova em Documentos.",
  },
  {
    id: "appearance",
    label: "Aparência e ajustes",
    description:
      "Aplique ajustes escolhidos; preferências de aparência ficam locais.",
  },
  {
    id: "summary",
    label: "Resumo",
    description: "Gere o relatório final da restauração.",
  },
]);
function restoreStepLabel(step) {
  return RESTORE_STEPS.find((item) => item.id === step)?.label ?? step;
}
var CHECKLIST_ITEMS = Object.freeze([
  {
    key: "licensesNoted",
    label: "Licenças anotadas",
    description: "Chaves de Windows, Office e programas anotadas ou no Cofre.",
  },
  {
    key: "passwordsExported",
    label: "Senhas exportadas",
    description: "Gerenciador de senhas exportado ou sincronizado.",
  },
  {
    key: "windowsOfficeKeysNoted",
    label: "Chaves Windows/Office",
    description: "Chaves de produto conferidas sem depender do PC atual.",
  },
  {
    key: "backupVerified",
    label: "Backup verificado",
    description: "Um backup foi concluído e verificado pelo PostFormat.",
  },
  {
    key: "usbReady",
    label: "Pendrive pronto",
    description: "Mídia de instalação oficial criada e testada.",
  },
  {
    key: "bitlockerRecoveryKeyNoted",
    label: "Chave do BitLocker",
    description: "Chave de recuperação do BitLocker anotada, se aplicável.",
  },
  {
    key: "networkChipsetDriversDownloaded",
    label: "Drivers de rede/chipset",
    description: "Drivers baixados dos sites oficiais para o pós-formatação.",
  },
  {
    key: "confirmationAccepted",
    label: "Confirmação final",
    description:
      "Você revisou tudo e entende que formatar apaga o disco escolhido.",
  },
]);
function backupWarningText(key) {
  switch (key) {
    case "backup.warning.noSources":
      return "Nenhuma pasta, arquivo ou save foi incluído.";
    case "backup.warning.longPaths":
      return "Existem caminhos longos; alguns arquivos podem falhar e serão listados.";
    case "backup.warning.fileLimit":
      return "O limite de arquivos foi atingido; o restante não entrou.";
    case "backup.warning.blockedFiles":
      return "Alguns arquivos não puderam ser lidos; veja a lista.";
    case "backup.warning.savesUnavailable":
      return "Os saves dos jogos não puderam ser detectados agora.";
    case "backup.warning.categoryWallpaper":
      return "Papel de parede ainda não é coletado automaticamente.";
    case "backup.warning.categoryTheme":
      return "Tema do Windows ainda não é coletado automaticamente.";
    case "backup.warning.categoryExplorer":
      return "Configurações do Explorer ainda não são coletadas automaticamente.";
    case "backup.warning.categoryStartup":
      return "Lista de inicialização ainda não é coletada automaticamente.";
    case "backup.warning.categoryTaskbar":
      return "Barra de tarefas ainda não é coletada automaticamente.";
    case "backup.warning.categoryWingetExport":
      return "Exportação winget ainda não é gerada automaticamente.";
    case "backup.warning.categoryWifi":
      return "Perfis de Wi-Fi não são coletados nesta fase.";
    default:
      return key;
  }
}
function backupBlockedReasonText(key) {
  switch (key) {
    case "backup.blocked.unreadable":
      return "sem permissão ou indisponível";
    case "backup.blocked.symlink":
      return "link simbólico/junction não seguido";
    case "backup.blocked.fileLimit":
      return "limite de arquivos";
    default:
      return key;
  }
}
function checklistLabel(key) {
  return (
    CHECKLIST_ITEMS.find((item) => `checklist.item.${item.key}` === key)
      ?.label ?? key
  );
}
var RESTORE_TEXTS = {
  "restore.message.welcome": "Pronto para começar a restauração guiada.",
  "restore.message.skipped": "Etapa pulada.",
  "restore.message.windowsUpdateManual":
    "Abra o Windows Update e instale as atualizações antes de continuar. O winget foi verificado.",
  "restore.message.noProgramsSelected": "Nenhum programa foi selecionado.",
  "restore.message.programsFinished":
    "Instalação dos programas iniciada/concluída.",
  "restore.message.programsFailed": "Uma ou mais instalações falharam.",
  "restore.message.noDriversSelected": "Nenhum periférico foi selecionado.",
  "restore.message.driversFinished":
    "Páginas/instalações de drivers processadas.",
  "restore.message.filesFinished":
    "Arquivos restaurados para a pasta em Documentos.",
  "restore.message.filesManual":
    "Nenhum backup selecionado. Saves continuam disponíveis na página Backup.",
  "restore.message.appearanceFinished": "Ajustes selecionados foram aplicados.",
  "restore.message.appearanceFailed":
    "A aplicação dos ajustes falhou; veja o histórico.",
  "restore.message.appearanceManual":
    "Preferências de aparência serão restauradas pelo perfil na Fase 12.",
  "restore.message.completed": "Restauração concluída e relatório gerado.",
  "restore.summary.wingetReady": "winget pronto",
  "restore.summary.wingetMissing": "winget ausente",
  "restore.summary.programs": "programas selecionados",
  "restore.summary.driversOpened": "páginas oficiais abertas",
  "restore.summary.driversInstalled": "drivers instalados",
  "restore.summary.filesRestored": "arquivos restaurados",
  "restore.summary.filesSkipped": "arquivos ignorados",
  "restore.summary.saveGamesSelected": "jogos com saves selecionados",
  "restore.summary.tweaksApplied": "ajustes aplicados",
};
function restoreText(key) {
  return RESTORE_TEXTS[key] ?? key;
}
