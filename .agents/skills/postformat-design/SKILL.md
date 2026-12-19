---
name: postformat-design
description: Corrige a interface visual, temas e animações do PostFormat no aplicativo e no site.
---

Inspecione os estilos existentes e a tela afetada antes de alterar a interface.
No desktop, edite os fragmentos em desktop/src/renderer e confira a ordem em modules-order.json.
Mantenha cores de texto e foco legíveis em todos os temas. Confira telas estreitas e ampliação.
Animações decorativas devem respeitar prefers-reduced-motion e não interceptar cliques.
Valide visualmente o resultado e execute os testes do desktop quando houver alterações.
