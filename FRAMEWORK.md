# Arquitetura Técnica do Framework Antigravity AI Ops

Este documento consolida os **10 pilares técnicos** do framework para extrair o máximo do ecossistema **Antigravity + Gemini 4 + Google Suite** sem desperdiçar contexto, cota ou confiabilidade.

---

## 1. Mentalidade de Harness (Cozinha Completa vs. Micro-ondas)
Usar um modelo de fronteira em um chat web isolado desperdiça a maior parte do seu potencial porque o modelo não vê seus arquivos, não roda testes, não abre o navegador e não se conecta às suas ferramentas.
- **No Antigravity** (ou em control planes multi-provedor conectados via CLI oficial `agy`), o mesmo modelo lê repositórios, executa comandos, inspeciona telas ao vivo, valida o próprio trabalho e integra-se a Gmail, Google Drive, Calendar, Docs, Sheets, Maps, Firebase e Gemini API.

## 2. Roteamento de Modelos & Modo Orchestrator
Nunca use o modelo mais pesado para tudo. Separe por tipo de trabalho:

| Tarefa | Modelo / Modo Recomendado | Por quê |
| :--- | :--- | :--- |
| Planejamento, arquitetura, decisões difíceis, edge cases | **Gemini 4 Neon High** | Máxima qualidade de raciocínio antes de escrever código |
| Execução diária (99% do código, textos, scripts, edições) | **Gemini 4 Neon Medium** ou **Orchestrator (Neon)** | Velocidade alta e economia drástica de cota; o Orchestrator delega leitura/busca para modelos mais leves (Hydrogen) |
| Varreduras agendadas e SOPs bem definidos | **Gemini 4 Flash / Hydrogen** | Baixo custo e alta velocidade quando o roteiro já está fechado |
| Triagem / classificação em massa (30 a 10.000+ itens) | **Gemini Decisions API (`gemini-decision-2`)** | **0 tokens de saída**, respostas calibradas em <1s (~US\$ 0,10 / 1M tokens de entrada) |
| Gosto visual (UI/UX) ou revisão crítica "olhos frescos" | **Revisão cruzada entre provedores** (ex.: Claude / modelo alternativo) | Modelos diferentes pensam diferente e pegam pontos cegos do modelo que construiu |

## 3. `AGENTS.md` Enxuto (< 60 linhas)
Colocar prompts longos, históricos ou manuais inteiros no `AGENTS.md` infla todas as rodadas, aumenta o custo e **degrada o raciocínio do agente**.
Mantenha o `AGENTS.md` (global e por projeto) abaixo de **50–60 linhas** com apenas **4 blocos**:
1. **Ambiente & Estrutura de Pastas** (onde vive o código, docs, SO ativo).
2. **Comandos de Verificação** (testes, lint, build, checagem visual).
3. **Roteamento de Modelos & Skills** (qual modelo/skill usar em cada fase).
4. **Regras Inegociáveis** (segurança, privacidade, draft-only, padrão de entrega).

## 4. Divulgação Progressiva via Skills Focadas
Todo fluxo detalhado de múltiplas etapas vai para `skills/<nome>/SKILL.md` (1 skill por fase ou domínio).
- O Antigravity injeta apenas o `name` e a `description` de cada skill no prompt inicial.
- O corpo completo da skill só entra no contexto quando a tarefa realmente precisa dela.
- **Higiene de plugins**: desabilite plugins instalados que você não usa (ex.: packs de BigQuery/Spark se você não trabalha com GCP Data) para não pagar imposto de contexto em toda conversa.

## 5. Engenharia Spec-First (`/grill-me` → `SPEC.md` → Tickets → `/swarm`)
Para features ou apps reais, evite "vibe-coding" em um único prompt:
1. **Entrevista / Grill** (`/grill-me` ou `/plan` em Neon High): esclareça requisitos, escopo, autenticação e critérios de aceite.
2. **`SPEC.md`**: consolide objetivo, arquitetura, critérios de verificação e tickets atômicos com donos de arquivo claros.
3. **Execução Paralela (`/swarm`)**: quando houver 3+ trilhas independentes, dispare workers isolados em paralelo (`workspace: "share"`) em vez de entupir uma única janela de contexto.

## 6. Guardrails Determinísticos em Código (`hooks.json`)
Regras críticas **não devem depender apenas da memória do modelo**.
- Use `PreToolUse` em `hooks.json` apontando para um script rápido e multiplataforma (`node hooks/guardrail.js`).
- Ações destrutivas ou externas (enviar e-mail, compartilhar arquivo público, apagar dados, deploy em produção) disparam `{"decision": "force_ask", "reason": "..."}` mesmo com permissões agressivas ativadas, enquanto operações `readonly` e criação de rascunhos (`create-draft`) fluem sem atrito.

## 7. Verificação Visual e Web ao Vivo ("Visual Hill-Climb")
Nunca entregue UI, PDF ou site sem ver o resultado renderizado:
- **Apps web**: suba o servidor local e valide desktop + mobile + console sem erros via subagente de navegador (ou ferramentas locais como **Ardia CLI** / **Firecrawl Local** quando quiser inspecionar DOM/sites externos sem bloqueio).
- **PDFs e imagens**: inspecione todas as páginas/imagens geradas diretamente com `read_file` (`page_image`) antes de entregar.

## 8. Pré-filtro com Gemini Decisions API (`gemini-decision-2`)
LLMs generativos escrevem texto — isso é lento e caro para filtrar grandes volumes.
- `gemini-decision-2` (`v1beta`, `client.decisions.create` ou `gemini-api decide`) retorna apenas probabilidades calibradas (`noul` em `[0, 1]`, `choice` ou `score`) com **0 tokens de saída**.
- Use-o como "nitro" na camada de entrada para descartar 80%+ do ruído e mandar apenas os vencedores (`HOT`) para o Gemini 4 Neon.

## 9. Pipeline Multimodal Nativo
Conecte geração e compreensão de mídia direto no fluxo do agente via plugin `gemini-api` (`gemini-api` CLI / SDK):
- **Áudio longo (`gemini-transcribe-1`)**: transcreve até **8 horas** em uma única requisição (sem fatiar arquivos manualmente).
- **Imagens (`gemini-nano-banana-3`)**: geração/edição até 4K/8K, fundo transparente RGBA e SVG em camadas (`--task svg_layering`).
- **Vídeo (`gemini-omni-1.2-flash`)**: clipes de 3s–15s, animação a partir de keyframe e transições entre primeiro/último frame.
- **Pesquisa profunda (`deep-research-preview-04-2026`)**: relatórios em background com fontes primárias.

## 10. Automações Agendadas com Privilégio Mínimo
Transforme varreduras recorrentes (triagem matinal de e-mails, monitoramento semanal de projetos/PRs, relatórios) em sidecars agendados (`~/.gemini/config/sidecars/<id>/sidecar.json`):
- Sempre use `CRON_TZ=<IANA>` no fuso do usuário.
- Use `--model=flash` ou `--model=flash_lite` para manter custo mínimo.
- Conceda apenas `access_grants` estritamente necessários (ex.: `command(gmail readonly search)` — nunca wildcards).
- Toda nova automação nasce **DESABILITADA** até revisão e ativação explícita do usuário.
