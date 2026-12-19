// src/renderer/src/lib/legal.ts
var LEGAL_UPDATED_AT = "2026-10-30";
var TERMS_SECTIONS = [
  {
    title: "1. Licença de uso",
    paragraphs: [
      "O PostFormat é fornecido sob licença proprietária, limitada, revogável e não exclusiva, para uso pessoal ou interno em computadores que você possui ou está autorizado a administrar. Você não pode redistribuir, vender, sublicenciar, contornar proteções, remover avisos legais nem usar o app para atividades ilícitas.",
      "A licença não transfere a propriedade do software, da marca, dos textos ou dos assets.",
    ],
  },
  {
    title: "2. Alterações no Windows",
    paragraphs: [
      "Algumas funções aplicam ajustes declarativos no Windows e exigem confirmação. O PostFormat cria snapshots e oferece reversão para os ajustes suportados, mas nenhum software pode garantir reversão perfeita em todas as versões, configurações, drivers ou alterações feitas por terceiros.",
      "Você é responsável por revisar cada prévia, manter backups atualizados e garantir que possui direitos administrativos sobre o computador. Não use o app em máquinas gerenciadas por terceiros sem autorização.",
    ],
  },
  {
    title: "3. Backup, restauração e dados",
    paragraphs: [
      "Backups, restaurações, cofres e perfis são operações do usuário. A perda de uma frase-senha pode tornar dados irrecuperáveis. O PostFormat não promete recuperar senhas, arquivos apagados por terceiros ou dados que não tenham sido incluídos em um backup.",
      "Você deve testar a restauração em ambiente seguro antes de depender dela em uma formatação real.",
    ],
  },
  {
    title: "4. Atualizações e terceiros",
    paragraphs: [
      "A verificação de atualizações é manual e só é habilitada em builds publicadas, assinadas e configuradas pelo distribuidor. O download usa o GitHub Releases oficial e exige assinatura compatível; o app não instala atualizações não verificadas.",
      "Login Discord e nuvem são opcionais e dependem do Supabase e de políticas próprias desses serviços. O PostFormat não controla disponibilidade, bloqueios ou mudanças de terceiros.",
    ],
  },
  {
    title: "5. Sem garantia",
    paragraphs: [
      "O software é fornecido “como está” e “conforme disponível”, sem garantia de adequação a um propósito específico, ausência de falhas ou compatibilidade com todo hardware. Nada nestes termos exclui direitos obrigatórios do consumidor previstos na legislação aplicável.",
      "Na máxima extensão permitida pela lei, o distribuidor não responde por lucros cessantes, perda indireta de dados ou danos decorrentes de uso contrário a estes termos, avisos do app ou documentação.",
    ],
  },
  {
    title: "6. Atualizações destes termos",
    paragraphs: [
      "Estes termos podem ser atualizados junto com o aplicativo. A versão exibida no app e nos arquivos do projeto identifica a versão aplicável. O uso continuado após uma atualização representa ciência da nova versão.",
    ],
  },
];
var PRIVACY_SECTIONS = [
  {
    title: "1. Princípio: local primeiro",
    paragraphs: [
      "O PostFormat não possui telemetria, analytics, anúncios ou rastreamento por padrão. Leituras de hardware, saúde, rede, processos e arquivos acontecem no seu computador e não são enviadas a um servidor do PostFormat.",
      "Logs ficam locais, são rotacionados e passam por sanitização para reduzir caminhos, tokens e outros dados sensíveis.",
    ],
  },
  {
    title: "2. Dados locais",
    paragraphs: [
      "Preferências, perfis, conquistas, cofre, histórico de backup, snapshots e relatórios ficam no armazenamento do aplicativo ou nos locais escolhidos por você. Perfis são cifrados em repouso; o cofre e backups criptografados usam chaves derivadas de frases que não são persistidas.",
      "Você pode excluir perfis e sessão pela aba Dados. Backups, cofre, preferências e arquivos exportados precisam ser removidos pelos caminhos correspondentes.",
    ],
  },
  {
    title: "3. Discord, Supabase e nuvem",
    paragraphs: [
      "Se você optar por entrar com Discord, o PostFormat recebe do Supabase/Discord apenas identificador, nome, avatar público e metadados de sessão necessários. Tokens ficam somente no processo principal, protegidos pelo Windows.",
      "A sincronização de perfis é opcional e sempre E2EE: o Supabase recebe envelope cifrado e metadados de versão. O conteúdo do perfil, incluindo nome, aparência e preferências, não é legível pelo servidor. A frase E2EE não é enviada nem persistida.",
    ],
  },
  {
    title: "4. Atualizações",
    paragraphs: [
      "Quando você clica em verificar atualizações em uma build configurada, o app consulta o GitHub Releases e envia apenas a requisição técnica padrão necessária para obter metadados públicos da release. Não há identificador de telemetria nem envio de dados do perfil nessa requisição.",
      "Sem essa ação, nenhuma consulta de atualização é feita.",
    ],
  },
  {
    title: "5. Retenção e direitos",
    paragraphs: [
      "Dados locais permanecem até você apagá-los ou desinstalar o aplicativo; o instalador não apaga automaticamente o diretório de dados, para evitar perda acidental. Dados na nuvem permanecem na sua conta Supabase até você apagar as linhas pela interface ou solicitar remoção.",
      "Para dúvidas ou solicitações de privacidade, use o canal de contato publicado no repositório oficial do projeto. Não envie senhas, tokens ou frases-senha em nenhum canal.",
    ],
  },
];
