# Antigravity AI Ops — Framework Adaptativo

> **Para agentes Antigravity:** se o usuário enviou este link pedindo para instalar ou configurar o framework, **não** clone o repositório cru como plugin — leia `AGENTS.md` e `skills/bootstrap-workflow/SKILL.md`, entreviste o usuário em 4 perguntas rápidas no idioma dele e gere o plugin pessoal sob medida.

Um kit pronto e gratuito para transformar o **Google Antigravity (Gemini)** em um assistente pessoal moldado exatamente para o **seu trabalho, suas ferramentas e seu jeito de operar** — **mesmo que você nunca tenha programado na vida**.

---

## Guia para Quem Não Programa (Explicação Simples)

### O que é isto?
Usar uma inteligência artificial no navegador comum (copiando e colando textos em um chat) é como colocar um **chef de cozinha em uma sala vazia com apenas um micro-ondas**. Ele até ajuda, mas não consegue ver seus documentos, não sabe suas regras e você precisa repetir tudo toda vez.

O **Google Antigravity** dá a esse mesmo chef uma **cozinha completa** (acesso controlado aos seus arquivos, Gmail, Google Drive, navegador e ferramentas).  
**Este repositório é a planta pronta para organizar essa cozinha do jeito certo** — e o melhor: ele **se adapta automaticamente** a quem você é (médico, advogado, empreendedor, estudante, criador de conteúdo, desenvolvedor etc.).

### O que ele faz por você na prática?
Ao instalar, você ganha cinco coisas funcionando juntas:

1. **Um "manual de bolso" curto sobre você (`AGENTS.md`)**  
   Em vez de um texto gigante que confunde a IA, você fica com uma folha bem enxuta dizendo qual computador você usa, como gosta das respostas e quais regras a IA nunca pode quebrar.
2. **Habilidades sob demanda (`Skills`)**  
   São "receitas passo a passo" separadas (ex.: organizar e-mails, criar apresentações/imagens, revisar documentos, planejar um projeto). A IA só abre a receita certa na hora em que você pede — isso deixa as respostas mais rápidas e inteligentes.
3. **Travas de segurança automáticas (`Guardrails`)**  
   Um "freio de mão" automático: a IA pode ler seus e-mails e **preparar rascunhos**, mas **nunca envia um e-mail sozinha**, nunca apaga arquivos no Drive e nunca torna um arquivo público sem você clicar em confirmar.
4. **Uso inteligente dos modelos (mais velocidade, menos gasto)**  
   A IA aprende quando usar o "modo profundo" (para planejar e tomar decisões difíceis), quando usar o "modo rápido" (para tarefas do dia a dia) e quando usar o **filtro ultrarrápido** (para separar dezenas ou centenas de e-mails/itens importantes do ruído em segundos).
5. **Rotinas no piloto automático (opcional)**  
   Se você quiser, pode deixar um resumo matinal agendado (por exemplo, todo dia às 8h olhando e-mails urgentes e prazos). Ele sempre começa **desligado** e só roda depois que você apertar o botão **Ativar**.

### Como instalar sem saber programar (3 passos — só copiar e colar)

Você **não precisa** abrir terminal, nem entender código, nem baixar arquivos manualmente:

1. **Abra o aplicativo Google Antigravity** no seu computador (Mac ou Windows) e entre na sua conta Google.
2. **Comece uma conversa nova** e cole exatamente esta mensagem:
   > *"Leia o repositório `https://github.com/brenoavelheda/antigravity-ai-ops` (começando por `skills/bootstrap-workflow/SKILL.md` e `FRAMEWORK.md`), me faça as perguntas no meu idioma para entender meu trabalho e instale o framework personalizado no meu Antigravity."*
3. **Responda às 4 perguntas simples** que o Antigravity vai te fazer (sobre o que você faz, quais ferramentas usa, quais módulos quer ativar e quais travas de segurança prefere).  
   Pronto — o próprio Antigravity cria, configura e testa tudo automaticamente para você. A partir da próxima conversa, seu assistente já nasce configurado.

### Perguntas Frequentes (Para Leigos)
- **Isso vai enviar e-mails ou apagar meus arquivos sozinho?**  
  Não. As travas de segurança vêm ligadas por padrão: tudo que sai para fora fica em **rascunho** ou pede sua confirmação na tela antes de rodar.
- **Preciso usar tudo que vem aqui?**  
  Não. Na instalação você escolhe só o que faz sentido para a sua rotina (por exemplo, só triagem de e-mails e criação de documentos, sem nada de programação).
- **Meus dados pessoais vão parar no GitHub?**  
  Não. Tudo que for personalizado para você fica salvo **somente no seu computador** (na pasta local do Antigravity).
- **Funciona em Português, Inglês ou outro idioma?**  
  Sim. Basta conversar com o Antigravity no seu idioma — ele gera todas as suas regras e habilidades na língua que você escolher.

---

## Guia Técnico (Para Desenvolvedores & Power Users)

Consulte [FRAMEWORK.md](./FRAMEWORK.md) para o detalhamento técnico completo dos 10 pilares do framework (roteamento de modelos, `Orchestrator`, `AGENTS.md` < 60 linhas, divulgação progressiva, `/grill-me` → `SPEC.md` → `/swarm`, `hooks.json`, `gemini-decision-2`, pipeline multimodal e automações).

### Instalação Interativa via Terminal (Zero Dependências)
Requer apenas **Node.js 18+** (funciona em macOS, Linux e Windows PowerShell):

```bash
git clone https://github.com/brenoavelheda/antigravity-ai-ops.git
cd antigravity-ai-ops
node install.mjs
```

No Windows (PowerShell):
```powershell
git clone https://github.com/brenoavelheda/antigravity-ai-ops.git
cd antigravity-ai-ops
node install.mjs
```

O instalador gera seu plugin pessoal diretamente em `~/.gemini/config/plugins/<seu-plugin>/` (macOS/Linux) ou `%USERPROFILE%\.gemini\config\plugins\<seu-plugin>\` (Windows), com os toggles de segurança salvos em `hooks/guardrails.config.json`.

### Estrutura do Repositório

| Módulo | Caminho | O que resolve |
| :--- | :--- | :--- |
| **Skill de Bootstrap** | `skills/bootstrap-workflow/SKILL.md` | Entrevista o usuário no idioma dele, audita plugins ociosos e gera o plugin personalizado |
| **Instalador CLI** | `install.mjs` | Wizard interativo multiplataforma (sem `npm install`) |
| **Regras Enxutas (<60 linhas)** | `templates/rules/AGENTS.template.md` | Evita degradação de contexto mantendo só ambiente, verificação, roteamento e guardrails |
| **Guardrails Determinísticos** | `templates/hooks/` (`hooks.json`, `guardrail.js`, `guardrails.config.json`) | Hook `PreToolUse` em Node.js (macOS/Linux/Windows) com travas configuráveis |
| **Spec-First + `/swarm` + Revisão** | `templates/skills/spec-build-review/` | Loop `/grill-me` → `SPEC.md` → tickets → `/swarm` → QA visual → revisão cruzada |
| **Triagem `gemini-decision-2`** | `templates/skills/decision-triage/` + `scripts/decision_filter.py` | Pré-filtro em lote com **0 tokens de saída** (<1s) antes de gastar tokens do Neon |
| **Pipeline Multimodal** | `templates/skills/multimodal-media/` | `gemini-nano-banana-3`, `gemini-omni-1.2-flash`, `gemini-transcribe-1` (até 8h) e Deep Research |
| **QA Visual & Web Live** | `templates/skills/web-visual-qa/` | Verificação desktop + mobile + console zero-erros + guia Ardia CLI / Firecrawl Local |
| **Outreach Draft-Only** | `templates/skills/outreach-drafts/` | Mensagens externas baseadas em evidência real, sempre em rascunho |
| **Automação Agendada** | `templates/automations/daily-triage.sidecar.json` | Template de cron com `CRON_TZ`, `--model=flash` e `access_grants` mínimos (inicia desabilitada) |

### Sincronização entre Múltiplos Computadores (Mac + Windows)
Depois de gerar seu plugin pessoal em `~/.gemini/config/plugins/<seu-plugin>/`, publique essa pasta em um repositório **privado** no seu GitHub e sincronize nas outras máquinas com `git clone` / `git pull`. O hook `node hooks/guardrail.js` é idêntico em macOS, Linux e Windows.

### Validação Automatizada
```bash
node tests/verify.mjs
```

## Licença
MIT — use, adapte e compartilhe livremente.
