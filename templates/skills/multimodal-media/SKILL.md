---
name: multimodal-media
description: >-
  Pipeline multimodal nativo via plugin gemini-api e subagente image-generator:
  imagens em alta precisão (gemini-nano-banana-3, RGBA/SVG), vídeos curtos
  (gemini-omni-1.2-flash), transcrição de áudios longos até 8h
  (gemini-transcribe-1) e Deep Research em background.
---

# Pipeline Multimodal Nativo (Nano Banana 3 + Omni Flash + Transcribe 1)

Use para produzir, editar ou transcrever mídia diretamente no Antigravity sem ficar alternando manualmente entre abas do AI Studio.

## 1. Transcrição de Áudio Longo (`gemini-transcribe-1`, até 8h em 1 chamada)
Evite fatiar gravações de aulas ou reuniões manualmente:
```bash
FILE_URI=$(gemini-api files upload ./gravacao.m4a --wait)
gemini-api transcribe -i "$FILE_URI" --no-speakers --format md --out ./transcricao.md
```
*(Para diarização de falantes, use blocos de até 15 minutos.)*

## 2. Geração & Edição de Imagens (`gemini-nano-banana-3`)
- Use o subagente `image-generator` ou `gemini-api image`:
  - **Fundo transparente (RGBA PNG)**: `--background transparent --output-mime-type image/png --image-size 2K`
  - **SVG editável em camadas**: `--task svg_layering --thinking-level medium`
  - **Edição com referência**: passe `-i ./imagem-base.png` e descreva exatamente o que mudar e o que preservar.
- **Regra para texto denso/tabelas**: gere gráficos e tabelas em código (SVG / HTML-para-PNG / PDF) em vez de rasterizar texto longo via modelo de imagem.

## 3. Vídeos Curtos (`gemini-omni-1.2-flash`)
Gere primeiro um keyframe limpo no Nano Banana 3 e depois anime:
```bash
VID_ID=$(gemini-api video "Movimento suave de câmera sobre a cena" \
  -m gemini-omni-1.2-flash -i ./keyframe.png --aspect-ratio 16:9 --resolution 1080p --async)
gemini-api video --resume "$VID_ID" --out ./clip.mp4
```

## 4. Pesquisa Profunda em Background
```bash
RUN_ID=$(gemini-api agent run "Pesquise [tema] com fontes primárias." \
  --agent deep-research-preview-04-2026 --background --jq '.id')
gemini-api agent status "$RUN_ID" --jq '.status'
```

## 5. Verificação Visual Obrigatória
Sempre inspecione toda imagem, slide ou frame gerado usando `read_file` antes de entregar ou publicar.
