// src/renderer/src/lib/phase12.ts
function phase12ErrorText(messageKey) {
  switch (messageKey) {
    case "errors.profile.safeStorageUnavailable":
      return "O Windows não disponibilizou o armazenamento seguro (DPAPI) para o perfil.";
    case "errors.profile.locked":
      return "O perfil está bloqueado. Desbloqueie com seu PIN ou frase-senha.";
    case "errors.profile.invalidSecret":
      return "PIN ou frase-senha incorretos.";
    case "errors.profile.notFound":
      return "Perfil não encontrado.";
    case "errors.profile.notActive":
      return "O perfil enviado não é o perfil ativo.";
    case "errors.profile.confirmationMismatch":
      return "Digite exatamente o nome do perfil para confirmar a exclusão.";
    case "errors.profile.cannotDeleteLast":
      return "Não é possível excluir o último perfil local.";
    case "errors.profile.limitReached":
      return "O limite de 200 perfis locais foi atingido.";
    case "errors.profile.unlockToDelete":
      return "Desbloqueie o perfil antes de excluí-lo.";
    case "errors.profile.exportActiveOnly":
      return "Exporte o perfil ativo. Troque de perfil e repita para exportar outro.";
    case "errors.profile.exportCancelled":
    case "errors.auth.exportCancelled":
      return "Exportação cancelada.";
    case "errors.profile.importFileInvalid":
      return "O arquivo não é um perfil exportado válido do PostFormat.";
    case "errors.profile.importExpired":
      return "A prévia de importação expirou. Selecione o arquivo novamente.";
    case "errors.profile.saveDialogUnavailable":
    case "errors.profile.openDialogUnavailable":
    case "errors.auth.saveDialogUnavailable":
      return "O diálogo de arquivo do sistema não está disponível.";
    case "errors.profile.keyMissing":
      return "A chave protegida deste perfil não foi encontrada ou não pode ser aberta.";
    case "errors.profile.invalidFile":
      return "O arquivo do perfil está corrompido ou não pertence a este app.";
    case "errors.profile.lockNotConfigured":
      return "Este perfil ainda não tem PIN ou frase-senha configurados.";
    case "errors.profile.initializeFailed":
      return "Não foi possível inicializar o armazenamento local de perfis.";
    case "errors.auth.discordUnavailable":
      return "O login Discord ainda não está habilitado no Supabase. Configure o provider Discord com as credenciais oficiais do seu app.";
    case "errors.auth.browserOpenFailed":
      return "Não foi possível abrir o navegador para o login Discord.";
    case "errors.auth.flowAlreadyRunning":
      return "Já existe um login Discord em andamento.";
    case "errors.auth.noPendingFlow":
      return "O retorno do Discord não corresponde a um login iniciado nesta sessão.";
    case "errors.auth.exchangeFailed":
    case "errors.auth.requestFailed":
      return "O Supabase não concluiu a autenticação. Verifique a conexão e a configuração do provider.";
    case "errors.auth.sessionExpired":
      return "A sessão expirou. Entre novamente.";
    case "errors.auth.invalidSession":
      return "A sessão retornada pelo Supabase não tem os dados esperados.";
    case "errors.auth.loginCancelled":
      return "Login Discord cancelado.";
    case "errors.auth.invalidState":
      return "O retorno do login não passou na validação de segurança. Tente novamente.";
    case "errors.auth.missingCode":
      return "O Discord não retornou o código de autorização. Tente novamente.";
    case "errors.auth.invalidAuthorizeUrl":
    case "errors.auth.invalidRedirect":
    case "errors.auth.supabaseInvalid":
      return "A configuração de autenticação do Supabase é inválida.";
    case "errors.auth.passphraseRequired":
      return "Informe uma frase-senha para exportar os dados.";
    case "errors.auth.accountDataUnavailable":
    case "errors.auth.cloudDataUnavailable":
      return "Os serviços de dados ainda não estão prontos para apagar a conta.";
    case "errors.auth.safeStorageUnavailable":
      return "A sessão não pode ser protegida pelo Windows neste ambiente.";
    case "errors.cloud.notConfigured":
      return "A nuvem exige login Discord e o recurso habilitado.";
    case "errors.cloud.passphraseRequired":
      return "Informe a frase-senha E2EE para sincronizar ou resolver o conflito.";
    case "errors.cloud.e2eeRequired":
      return "A nuvem do PostFormat só aceita perfis cifrados no app. E2EE não pode ser desligado.";
    case "errors.cloud.syncFailed":
      return "A sincronização falhou. O perfil local não foi alterado.";
    case "errors.cloud.profileTooLarge":
      return "O perfil é grande demais para a nuvem. Reduza o histórico ou os dados do perfil.";
    case "errors.cloud.conflictNotFound":
      return "O conflito não existe mais. Atualize o status.";
    case "errors.cloud.conflictFailed":
      return "Não foi possível resolver o conflito.";
    case "errors.cloud.decryptFailed":
      return "A frase-senha não abriu o perfil remoto ou o envelope está inválido.";
    case "errors.cloud.profileMismatch":
      return "O perfil ativo mudou desde o início da sincronização.";
    case "errors.cloud.permissionDenied":
      return "O Supabase recusou a operação para esta conta (RLS).";
    case "errors.cloud.requestFailed":
      return "Não foi possível falar com o Supabase.";
    case "errors.cloud.invalidRemoteRow":
      return "O perfil remoto veio em um formato inesperado.";
    case "errors.cloud.sharesUnsupported":
      return "Compartilhamento público de perfis não faz parte desta fase.";
    case "errors.cloud.invalidSupabaseUrl":
      return "A URL do Supabase é inválida.";
    case "profile.import.warnings.differentAccount":
      return "O perfil foi exportado por outra conta; ele será associado à conta atual.";
    case "profile.import.warnings.localPathsRemoved":
      return "Caminhos locais de imagem, wallpaper, origem e destino de backup foram removidos.";
    case "profile.import.warnings.volatileStateCleared":
      return "Histórico local e registros de tweaks aplicados foram limpos na importação.";
    case "auth.config.discordUnavailable":
      return "Provider Discord não configurado no Supabase.";
    case "auth.config.portableUnavailable":
      return "Login Discord indisponível na versão portátil.";
    case "auth.config.ready":
      return "Login Discord disponível.";
    default:
      return messageKey;
  }
}
function authModeLabel(mode) {
  switch (mode) {
    case "discord":
      return "Discord";
    case "local":
      return "Conta local";
    case "guest":
      return "Convidado";
    default:
      return "Sem sessão";
  }
}
function cloudResultText(result) {
  switch (result.messageKey) {
    case "cloud.sync.succeeded":
      return "Perfil cifrado sincronizado.";
    case "cloud.sync.conflict":
      return "Existe uma versão mais nova na nuvem. Resolva o conflito abaixo.";
    case "cloud.conflict.localKept":
      return "A versão local foi enviada e substituiu a remota.";
    case "cloud.conflict.remoteApplied":
      return "A versão remota foi aplicada ao perfil ativo.";
    case "cloud.conflict.keptBoth":
      return "A versão remota foi importada como um novo perfil local.";
    case "cloud.conflict.remoteMissing":
      return "A versão remota não existe mais; o conflito foi encerrado.";
    default:
      return phase12ErrorText(result.messageKey);
  }
}
var CONFLICT_RESOLUTION_LABELS = {
  "use-local": "Manter local e substituir a nuvem",
  "use-remote": "Aplicar a versão remota",
  "keep-both": "Importar a remota como novo perfil",
};
