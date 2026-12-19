// src/renderer/src/lib/phase13.ts
function updateMessageText(status) {
  switch (status.messageKey) {
    case "update.developmentBuild":
      return "Build de desenvolvimento: a verificação só existe na versão instalada e assinada.";
    case "update.portableBuild":
      return "A versão portátil não se atualiza sozinha. Baixe uma nova versão portátil e substitua o arquivo.";
    case "update.disabled":
      return "O canal de atualizações está desativado nesta build.";
    case "update.notConfigured":
      return "Canal de atualização ainda não configurado pelo distribuidor. Nada foi consultado na rede.";
    case "update.signingRequired":
      return "Atualizações exigem build assinado com publisherName. Sem assinatura, o canal fica desativado por segurança.";
    case "update.idle":
      return "A versão instalada consulta o GitHub Releases automaticamente ao iniciar e a cada 6 horas.";
    case "update.checking":
      return "Consultando a release oficial…";
    case "update.upToDate":
      return "Você já está na versão mais recente deste canal.";
    case "update.available":
      return status.availableVersion
        ? `Versão ${status.availableVersion} disponível. O download pode ser iniciado.`
        : "Atualização disponível.";
    case "update.downloading":
      return status.progressPercent === null
        ? "Baixando a atualização verificada…"
        : `Baixando a atualização verificada… ${status.progressPercent}%`;
    case "update.downloaded":
      return "Atualização baixada e verificada. Será instalada ao sair do PostFormat. Você também pode reiniciar agora.";
    case "update.installing":
      return "Fechando o PostFormat para instalar a atualização…";
    case "update.checkFailed":
      return "Não foi possível verificar atualizações. Nada foi baixado ou alterado.";
    case "update.downloadFailed":
      return "O download falhou ou a assinatura foi recusada. O app atual não foi alterado.";
    default:
      return status.messageKey;
  }
}
function updatePhaseLabel(phase) {
  switch (phase) {
    case "unsupported":
      return "indisponível nesta build";
    case "not-configured":
      return "não configurado";
    case "idle":
      return "pronto";
    case "checking":
      return "verificando";
    case "up-to-date":
      return "atualizado";
    case "available":
      return "atualização disponível";
    case "downloading":
      return "baixando";
    case "downloaded":
      return "pronto para instalar";
    case "installing":
      return "instalando";
    case "error":
      return "falhou";
    default:
      return phase;
  }
}
function updatePhaseTone(phase) {
  switch (phase) {
    case "up-to-date":
      return "success";
    case "available":
    case "downloaded":
      return "warning";
    case "downloading":
    case "checking":
      return "info";
    case "error":
      return "danger";
    default:
      return "neutral";
  }
}
function isUpdateBusy(status) {
  return (
    status?.phase === "checking" ||
    status?.phase === "downloading" ||
    status?.phase === "installing"
  );
}
function phase13ErrorText(messageKey) {
  switch (messageKey) {
    case "update.notReady":
      return "A atualização ainda não foi baixada e verificada.";
    case "errors.update.unavailable":
      return "O serviço de atualização não está disponível.";
    default:
      return messageKey;
  }
}
