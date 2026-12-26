---
name: spec-build-review
description: >-
  Fluxo de engenharia spec-first: entrevista (/grill-me) -> SPEC.md -> tickets
  atômicos -> execução roteada por modelo (/swarm para frentes paralelas) ->
  verificação visual no navegador -> revisão cruzada "olhos frescos". Use ao
  iniciar novas features, refatorações ou projetos.
---

# Engenharia Spec-First, `/swarm` & Revisão Cruzada

Use este fluxo no lugar de "vibe-coding" em um único prompt sempre que for construir ou refatorar software real.

## Fase 1 — Entrevista & `SPEC.md` (Gemini 4 Neon High)
1. Antes de escrever código, feche ambiguidades em 1–2 rodadas curtas (recomende `/grill-me` para decisões de arquitetura):
   - Fluxo principal do usuário e o que está **fora de escopo**.
   - Fronteiras de autenticação, banco de dados e segurança.
   - Critérios objetivos de verificação (o que prova que ficou pronto).
2. Crie ou atualize um `SPEC.md` enxuto na raiz do projeto (Objetivo, Escopo, Arquitetura, Critérios de Aceite, Tickets).
3. Mantenha o `AGENTS.md` do repositório abaixo de 60 linhas — nunca copie o `SPEC.md` inteiro para o `AGENTS.md`.

## Fase 2 — Execução Roteada (Neon Medium / Orchestrator / `/swarm`)
1. Divida o `SPEC.md` em tickets atômicos com donos de arquivo claros.
2. Para 1–2 frentes acopladas: execute com **Gemini 4 Neon Medium** ou **Orchestrator (Neon)**.
3. Para 3+ frentes independentes (ex.: UI + API + testes + docs): recomende **`/swarm`** com workspaces isolados (`share`) para trabalhar em paralelo sem poluir uma única janela de contexto.

## Fase 3 — Verificação Visual Obrigatória ("Visual Hill-Climb")
1. Suba o servidor local de preview e inspecione via subagente `browser`.
2. Valide:
   - Estado não autenticado vs. autenticado (se houver login).
   - Viewport **desktop** (`1280x800`) e **mobile** (`390x844`).
   - Zero erros no console, zero elementos cortados ou sobrepostos.
3. Corrija cada defeito encontrado e tire novo print antes de aprovar.

## Fase 4 — Revisão Cruzada ("Olhos Frescos")
Para entregas críticas, mudanças de segurança ou páginas públicas:
1. Faça uma revisão adversarial do plano ou do `git diff` com uma segunda perspectiva — via subagente focado exclusivamente em bugs/edge cases ou rodando um segundo provedor/modelo local (ex.: Claude / OpenCode) sobre o diff.
2. Entregue um resumo objetivo: o que mudou, o que foi verificado e eventuais decisões abertas antes do deploy.
