# {{DISPLAY_NAME}} — Regras Globais (`AGENTS.md`)

## 1. Ambiente & Pastas
- Sistemas operacionais ativos: {{OS_SUMMARY}}. Sempre respeite o shell do SO atual (nunca misture sintaxe PowerShell em macOS/Linux nem POSIX em Windows).
- Repositórios de código vivem em {{CODE_DIR}} e sincronizam via Git/GitHub — nunca coloque `.git` nem bancos SQLite dentro de pastas sincronizadas na nuvem (Google Drive/OneDrive).
- Ferramentas e integrações principais: {{TOOLS_SUMMARY}}.
- Idioma padrão de trabalho: {{LANGUAGE}}.

## 2. Roteamento de Modelos & Harness
- Planejamento, arquitetura, specs e decisões complexas -> **Gemini 4 Neon High**.
- Execução diária (código, textos, scripts, edições) -> **Gemini 4 Neon Medium** ou **Orchestrator (Neon)** (delega leitura/busca para modelos mais leves).
- Varreduras agendadas e SOPs fechados -> **Gemini 4 Flash / Hydrogen**.
- Triagem/classificação de alto volume (30+ itens) -> **Gemini Decisions API (`gemini-decision-2`)** antes de gastar tokens do Neon.
- Entregas paralelas em 3+ frentes independentes -> **`/swarm`** com workers isolados.
- UI crítica ou revisão "olhos frescos" de plano/diff -> revisão cruzada com outro modelo/provedor quando disponível.
- Mantenha este arquivo abaixo de 60 linhas; fluxos detalhados vivem em `skills/` e carregam sob demanda.

## 3. Verificação Antes de Entregar
- Web apps/UI: verifique visualmente desktop + mobile e console sem erros antes de concluir ou fazer deploy.
- PDFs/imagens geradas: inspecione o resultado visual com `read_file` antes de entregar.
- Scripts/dados: valide com testes automatizados ou parser em código; nunca transcreva dados críticos manualmente.

## 4. Regras Inegociáveis
- **Zero dados sensíveis em memória persistente**: nunca grave credenciais, chaves de API, dados privados de clientes/pacientes ou informações confidenciais em regras, skills ou memória.
- **Draft-only por padrão**: nunca envie e-mails, mensagens externas ou compartilhe arquivos publicamente sem confirmação explícita (enforced por `hooks.json`).
- **Sinal acima de ruído**: respostas diretas, estruturadas e acionáveis, sem enrolação. {{EXTRA_GUARDRAIL}}
