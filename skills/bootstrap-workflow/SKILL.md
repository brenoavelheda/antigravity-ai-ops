---
name: bootstrap-workflow
description: >-
  Instala e adapta o framework Antigravity AI Ops de acordo com as necessidades,
  ferramentas, idioma e sistema operacional de cada usuário. Use quando o usuário
  pedir para instalar, configurar ou adaptar este repositório/framework no seu
  Antigravity.
---

# Bootstrap Personalizado — Antigravity AI Ops

Use esta skill quando uma pessoa apontar para este repositório e pedir para instalar ou adaptar o framework ao fluxo de trabalho dela.

**Regra de idioma**: conduza a entrevista e gere os arquivos de regras/skills no **mesmo idioma em que o usuário escreveu** (ou no idioma que ele escolher).

## Fase 1 — Auditoria Rápida do Ambiente Atual (Read-Only)
Antes de perguntar o óbvio, inspecione rapidamente (sem ler segredos nem dados privados):
1. Sistema operacional ativo (`macOS`, `Windows` ou `Linux`) e fuso horário local.
2. Plugins já instalados no Antigravity (via `GetAllPlugins` projetando apenas `name`, `dir`, `disabled`, contagem de `skills`, `rules`, `hooks` — nunca leia `SKILL.md` completo nem edite `config.json`).
3. Identifique se há plugins pesados instalados sem uso que podem estar inflando o contexto do usuário (ex.: packs de dados/cloud não utilizados) para recomendar desabilitá-los no final.

## Fase 2 — Entrevista Curta (Máximo 4 Perguntas)
Faça perguntas objetivas (use `ask_question` se disponível, ou 4 itens numerados curtos) para personalizar o setup:
1. **Papel & Fluxo Diário**: Qual é o seu trabalho principal (ex.: dev/engenharia, fundador/produto, saúde/clínica, jurídico, agência/vendas, pesquisa/conteúdo) e quais são as 2–4 tarefas que você mais repete toda semana?
2. **Ferramentas & Ecossistema**: Quais ferramentas você usa no dia a dia (Gmail, Drive, Calendar, GitHub, Firebase, Cloudflare, Notion, banco de dados local, outro modelo como Claude/OpenCode) e trabalha em 1 ou mais máquinas (Mac + Windows)?
3. **Módulos do Framework**: Quais skills quer ativar agora?
   - `spec-build-review` (Spec-first `/grill-me` → `SPEC.md` → `/swarm` → QA visual → revisão cruzada)
   - `decision-triage` (Triagem rápida + pré-filtro `gemini-decision-2` sem tokens de saída)
   - `multimodal-media` (`gemini-nano-banana-3`, `gemini-omni-1.2-flash`, `gemini-transcribe-1`)
   - `web-visual-qa` (Verificação visual desktop/mobile + Ardia CLI / Firecrawl Local)
   - `outreach-drafts` (Mensagens/e-mails baseados em evidência, sempre draft-only)
   - + 1 ou 2 skills sob medida do domínio do usuário (ex.: revisão de contratos, análise clínica, suporte a clientes, pesquisa acadêmica).
4. **Guardrails & Automação**:
   - Quais travas determinísticas (`hooks.json`) quer ativas? (padrão recomendado: draft-only para e-mail, confirmação para compartilhamento público/delete no Drive, confirmação para deploy em produção).
   - Quer criar uma automação agendada (ex.: triagem matinal ou semanal, sempre criada **DESABILITADA** até você ativar)?

## Fase 3 — Gerar o Plugin Pessoal do Usuário
Crie o plugin personalizado em `~/.gemini/config/plugins/<slug>-ops/` (macOS/Linux) ou `%USERPROFILE%\.gemini\config\plugins\<slug>-ops\` (Windows), verificando antes que `<slug>-ops` não colide com nenhum plugin existente:

1. **`plugin.json`**: Manifesto limpo com `name`, `displayName`, `version`, `description` e exatamente 3 `suggestedPrompts` adaptados ao trabalho do usuário.
2. **`rules/AGENTS.md`**: Estritamente **< 60 linhas**, baseado em `templates/rules/AGENTS.template.md`, preenchido apenas com:
   - Ambiente & pastas do usuário (multi-SO se aplicável; código via GitHub, nunca `.git`/SQLite em sync de nuvem)
   - Comandos de verificação
   - Tabela de roteamento de modelos (Neon High → Neon Medium / Orchestrator → Flash/Hydrogen → `gemini-decision-2` → revisão cruzada)
   - Regras inegociáveis (privacidade/zero dados sensíveis em memória, draft-only, estilo de comunicação preferido).
3. **`hooks.json` + `hooks/guardrail.js` + `hooks/guardrails.config.json`**: Copie os arquivos de `templates/hooks/` e ajuste `guardrails.config.json` conforme as escolhas da Fase 2.
4. **`skills/`**: Copie apenas os módulos escolhidos de `templates/skills/` (adaptando exemplos e idioma ao usuário) e crie as skills sob medida do domínio dele, mantendo cada `SKILL.md` focado e enxuto.
5. **Automação opcional**: Se o usuário pediu uma automação agendada, siga rigorosamente o fluxo da skill `automation` (anuncie antes de criar, escreva `sidecar.json` com `CRON_TZ`, `--model=flash`, `access_grants` mínimos verificados, nunca edite `config.json`, e exiba `<automation-card sidecar-id="..."></automation-card>` destacando que inicia **DESABILITADA**).

## Fase 4 — Verificação Obrigatória Antes de Entregar
1. Valide JSON de `plugin.json`, `hooks.json` e `guardrails.config.json`.
2. Confirme que `rules/AGENTS.md` tem **≤ 60 linhas**.
3. Teste `node hooks/guardrail.js` com payloads de teste (operações permitidas vs. bloqueadas com `force_ask`).
4. Confirme via `GetAllPlugins` (ou checagem em disco) que o plugin aparece listado com suas skills, regras e hooks.
5. Entregue um resumo enxuto com:
   - Link `[<slug>-ops](customization://<slug>-ops)` para gerenciar o plugin
   - Quais plugins ociosos vale desabilitar para limpar contexto
   - Como sincronizar o plugin entre máquinas via repositório GitHub privado (se usar mais de um computador)
   - Quais plugins oficiais do Marketplace faltam para o fluxo dele (usando `search_marketplace` se apropriado).
