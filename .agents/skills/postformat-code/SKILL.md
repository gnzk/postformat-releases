---
name: postformat-code
description: Investiga e corrige lógica, IPC, catálogo e atualizações do aplicativo PostFormat.
---

Localize o fragmento em desktop/src/main/modules e verifique sua ordem de concatenação.
Preserve a validação de assinaturas e as restrições do processo principal.
Não invente endpoints, chaves ou versões de catálogo. Diferencie dados embutidos de dados remotos.
Acrescente testes de regressão para o comportamento alterado e execute npm test em desktop.
