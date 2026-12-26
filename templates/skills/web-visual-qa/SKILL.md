---
name: web-visual-qa
description: >-
  Auditoria de sites ao vivo, inspeção de DOM e verificação visual iterativa
  (desktop + mobile + console sem erros) antes de entregar qualquer interface
  web. Inclui referência opcional para Ardia CLI e Firecrawl Local.
---

# Web Live Inspection & Visual Hill-Climb QA

Nunca deduza se uma página ou app está funcionando — inspecione a renderização real.

## Checklist Obrigatório de QA Visual
1. **Desktop (`1280x800`) e Mobile (`390x844`)**: verifique layout responsivo, legibilidade, alinhamento e ausência de overflow horizontal.
2. **Console & Rede**: confirme zero erros de JavaScript e zero chamadas quebradas (`4xx`/`5xx`) relevantes.
3. **Fluxos críticos**: teste o estado deslogado (auth gate), o caminho feliz principal e pelo menos um estado vazio/erro.
4. **Loop de refinamento**: se encontrar defeito visual ou funcional, corrija no código e tire novo screenshot para confirmar antes de declarar pronto.

## Ferramentas Complementares (Opcionais)
- **Subagente `browser` integrado**: padrão no Antigravity para inspecionar `localhost` e sites interativos com screenshot e DOM.
- **Firecrawl Local** (`cargo install firecrawl-local`): útil quando você quer converter páginas externas em Markdown limpo localmente (com servidor MCP) sem enviar dados para a nuvem.
- **Ardia Browser CLI**: navegador Chromium focado em agentes com baixo consumo de CPU e CLI dedicada para capturar páginas logadas em abas separadas sem roubar o foco do usuário.
