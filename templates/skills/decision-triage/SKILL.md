---
name: decision-triage
description: >-
  Triagem rápida de alto volume (e-mails, leads, logs, bancos de questões,
  artigos ou planilhas) usando a Gemini Decisions API (gemini-decision-2, 0
  tokens de saída, <1s) como pré-filtro antes de enviar apenas os itens
  relevantes para o Gemini 4 Neon.
---

# Triagem de Alto Volume com `gemini-decision-2`

Use quando precisar classificar ou filtrar **dezenas, centenas ou milhares de itens** (e-mails, leads, tickets, documentos, linhas de CSV, artigos) sem desperdiçar tempo nem tokens de um LLM generativo.

## Por que usar `gemini-decision-2`
- Modelos generativos escrevem texto para cada item (lento e caro em lote).
- `gemini-decision-2` (`v1beta`, `client.decisions.create` ou `gemini-api decide`) gera **0 tokens de saída** (~US\$ 0,10 / 1M tokens de entrada) e retorna probabilidades calibradas (`noul` em `[0, 1]`, `choice` ou `score`) em menos de 1 segundo.

## Fluxo em 3 Passos
1. **Defina 1 a 5 perguntas objetivas** (sim/não ou escala) que separam o que importa do ruído.
2. **Rode o pré-filtro**:
   - **Item único via CLI (`gemini-api`):**
     ```bash
     cat item.txt | gemini-api decide --stdin "Este item exige ação prioritária nas próximas 48 horas?"
     ```
   - **Lote em JSONL via script incluso ([scripts/decision_filter.py](./scripts/decision_filter.py)):**
     ```bash
     python3 ./scripts/decision_filter.py --input items.jsonl --rubric rubric.json --threshold 0.70
     ```
     *(Requer venv Python com `google-genai>=3.8.0` e `GEMINI_API_KEY` configurada.)*
3. **Aprofunde apenas nos vencedores (`HOT`)**: passe somente os itens acima do limiar para o **Gemini 4 Neon** (ou `/swarm` se cada vencedor exigir uma entrega independente).

## Formato de `rubric.json`
```json
{
  "urgent_action": {
    "type": "noul",
    "instructions": "Does this item require concrete human action within 48 hours?"
  },
  "high_value": {
    "type": "noul",
    "instructions": "Is this a high-priority opportunity or critical risk?"
  }
}
```
