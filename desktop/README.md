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

A pipeline em .github/workflows/windows.yml verifica build, testes e auditoria no GitHub Actions. A licença recuperada está em LICENSE.
