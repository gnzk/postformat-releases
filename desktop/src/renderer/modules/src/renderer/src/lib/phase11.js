// src/renderer/src/lib/phase11.ts
var REACTIONS = {
  "mascot.reaction.appOpen": {
    fun: "Cheguei! Vamos dar uma olhada no seu PC?",
    serious: "Pronto para diagnosticar o sistema.",
    short: "Online.",
  },
  "mascot.reaction.onboarding": {
    fun: "Bem-vindo! Eu sou a Faísca. Vou acompanhar sem mexer em nada sem você.",
    serious: "PostFormat configurado. Só altero o sistema com sua confirmação.",
    short: "Oi!",
  },
  "mascot.reaction.thinking": {
    fun: "Deixa eu pensar um instante…",
    serious: "Analisando o estado atual.",
    short: "Analisando…",
  },
  "mascot.reaction.tweakApplying": {
    fun: "Aplicando com snapshot. Já guardei o caminho de volta.",
    serious: "Aplicando a alteração de forma reversível.",
    short: "Aplicando…",
  },
  "mascot.reaction.tweakSuccess": {
    fun: "Pronto! E o caminho de volta está guardado.",
    serious: "Alteração aplicada com snapshot registrado.",
    short: "Feito.",
  },
  "mascot.reaction.tweakError": {
    fun: "Algo não saiu como esperado. Nada foi forçado.",
    serious: "A operação falhou; o snapshot permanece disponível.",
    short: "Falhou.",
  },
  "mascot.reaction.backupStarted": {
    fun: "Copiando com hash. Pode deixar comigo.",
    serious: "Backup iniciado com verificação de integridade.",
    short: "Copiando…",
  },
  "mascot.reaction.backupSuccess": {
    fun: "Backup concluído e conferido!",
    serious: "Backup concluído; hashes verificados.",
    short: "Backup ok.",
  },
  "mascot.reaction.backupError": {
    fun: "O backup falhou, mas seus arquivos originais estão intactos.",
    serious: "Falha no backup; a origem não foi alterada.",
    short: "Falhou.",
  },
  "mascot.reaction.driftDetected": {
    fun: "Percebi uma mudança fora do PostFormat.",
    serious: "Há ajustes fora do estado esperado.",
    short: "Drift.",
  },
  "mascot.reaction.healthAlert": {
    fun: "Tem um alerta de saúde para você ver.",
    serious: "A Central de Saúde encontrou um ponto de atenção.",
    short: "Alerta.",
  },
  "mascot.reaction.achievementUnlocked": {
    fun: "Conquista nova! Dá uma olhada no painel.",
    serious: "Uma conquista foi desbloqueada.",
    short: "Conquista!",
  },
  "mascot.reaction.idle": {
    fun: "Zzz… o PC está estável.",
    serious: "Sistema em espera.",
    short: "Zzz.",
  },
  "mascot.reaction.gameBoostStarted": {
    fun: "Sessão iniciada. O plano anterior volta ao sair.",
    serious: "Game Booster ativo com revert preparado.",
    short: "Booster on.",
  },
  "mascot.reaction.gameBoostEnded": {
    fun: "Fim da sessão. Tudo de volta ao normal.",
    serious: "Sessão encerrada e estado restaurado.",
    short: "Restaurado.",
  },
};
function mascotReactionText(messageKey, tone) {
  return REACTIONS[messageKey]?.[tone] ?? messageKey;
}
var TIPS = {
  "mascot.tip.healthAlert":
    "Vi um alerta na saúde do PC. Quer abrir a Central de Saúde comigo?",
  "mascot.tip.backupMissing":
    "Ainda não encontrei um backup seu. Preparar uma cópia agora pode evitar dor de cabeça.",
  "mascot.tip.optimizeFirst":
    "Se quiser, posso te mostrar os ajustes reversíveis. Você escolhe o que aplicar.",
  "mascot.tip.customize":
    "Posso mudar de cor, nome e acessórios. É só cosmético — nada toca no Windows.",
};
function mascotTipText(messageKey) {
  return TIPS[messageKey] ?? messageKey;
}
var MASCOT_TONE_LABELS = {
  fun: "Divertido",
  serious: "Sério",
  short: "Curto",
};
var MASCOT_POSITION_LABELS = {
  "bottom-right": "Inferior direito",
  "bottom-left": "Inferior esquerdo",
  "top-right": "Superior direito",
  "top-left": "Superior esquerdo",
};
var MASCOT_TIP_ACTION_LABELS = {
  none: "Fechar",
  "open-health": "Abrir Saúde",
  "open-optimize": "Abrir Otimizar",
  "open-drift": "Revisar alterações",
  "open-backup": "Abrir Backup",
  "open-customize": "Personalizar Faísca",
};
function phase11ErrorText(messageKey) {
  switch (messageKey) {
    case "errors.mascot.invalidName":
      return "Escolha um nome não vazio para a Faísca.";
    case "errors.mascot.accessoryLocked":
      return "Esse acessório ainda não foi desbloqueado por uma conquista.";
    case "errors.achievements.notUnlocked":
      return "Essa conquista ainda não foi desbloqueada.";
    case "errors.bridge.unavailable":
      return "A ponte segura do PostFormat ainda não está pronta.";
    default:
      return messageKey;
  }
}
function mascotTipRoute(action) {
  switch (action) {
    case "open-health":
      return "health";
    case "open-optimize":
    case "open-drift":
      return "optimize";
    case "open-backup":
      return "backup";
    case "open-customize":
      return "customize";
    default:
      return null;
  }
}
