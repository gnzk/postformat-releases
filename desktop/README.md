# PostFormat

Projeto reconstruído a partir da distribuição Windows 0.1.0.

## Desenvolvimento

Instale Node.js 22.12 ou superior no Windows.

~~~powershell
npm ci
npm run doctor
npm run check
npm test
npm start
~~~

## Organização

- src/main/modules contém fragmentos do processo principal.
- src/renderer/modules contém fragmentos da interface.
- src/preload contém a ponte IPC.
- src/renderer/assets contém CSS e a recuperação de inicialização.
- helper.cjs e launch-helper.ps1 contêm os auxiliares recuperados.
- reference contém os bundles de referência.
- INTERFACE.md contém o índice dos componentes e funções.
- REVISAO.md registra correções e verificações.

Os fragmentos compartilham escopo. Os arquivos modules-order.json definem a ordem de concatenação de cada bundle. Execute npm run build para gerar dist após editar. Para atualizar o índice, execute node scripts/index.cjs.

## Limitações

Os arquivos TypeScript e JSX originais não estavam na distribuição. A interface e o processo principal foram separados em fragmentos JavaScript editáveis. A atualização do Electron requer validação funcional em Windows. O helper pode modificar o sistema e deve ser testado em máquina virtual antes de uso real.

A pipeline na raiz do repositório de publicação verifica o aplicativo no GitHub Actions. A licença recuperada está em LICENSE.

## Atualizações Windows

A instalação NSIS verifica o GitHub Releases 15 segundos após iniciar e a cada 6 horas. Uma atualização válida é baixada em segundo plano e instalada ao sair normalmente. Também é possível reiniciar para instalar pela tela de atualizações. A versão portátil e builds sem o marcador de instalação ficam fora desse fluxo.

O feed é gnzk/postformat-releases. A publicação automática ocorre ao enviar uma nova versão de package.json para a branch postformat-evolution. Uma versão já publicada é ignorada. Incremente a versão para publicar alterações.

Sem certificado configurado, o fluxo publica uma prévia identificada como sem assinatura, com instalador e portátil. A prévia não participa do canal de atualização automática. Com o certificado configurado, o fluxo publica a versão estável assinada.

Para habilitar a publicação, configure no GitHub Actions o segredo WINDOWS_CSC_LINK com o certificado Authenticode e, se necessário, WINDOWS_CSC_KEY_PASSWORD. Configure a variável WINDOWS_PUBLISHER_NAME com o nome do editor presente no certificado. O certificado deve ser confiável no Windows. A pipeline assina e verifica os executáveis antes de publicar o instalador, o portátil e os metadados.

Sem certificado, npm run package:win gera builds locais sem assinatura e a atualização automática permanece desativada. A primeira instalação assinada deve ser feita manualmente. Builds anteriores sem configuração de atualização não conseguem receber esta mudança automaticamente.

O workflow de publicação está em .github/workflows/release-windows.yml na raiz do repositório de publicação. Para gerar uma release assinada localmente, configure CSC_LINK, CSC_KEY_PASSWORD e WINDOWS_PUBLISHER_NAME e execute npm run package:release no Windows.
